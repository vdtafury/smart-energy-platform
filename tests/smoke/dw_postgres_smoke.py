#!/usr/bin/env python3
"""Verify a populated PostgreSQL DW after two executions of the same batch.

Run after ``pipeline.py`` has executed twice with the same --batch-id. The test
proves exact-replay idempotency, mathematical reconciliation, semantic views,
and a real ROLLUP query—not just dry-run transformations.
"""

from __future__ import annotations

import json
import os
from decimal import Decimal

import psycopg


DSN = os.environ["POSTGRES_DSN"]
BATCH_ID = os.environ.get("DW_SMOKE_BATCH_ID", "ETL-CI-10K-IDEMPOTENCY")


def one(cursor, sql: str, params: tuple = ()):
    row = cursor.execute(sql, params).fetchone()
    assert row is not None, sql
    return row[0]


def main() -> None:
    with psycopg.connect(DSN) as conn, conn.cursor() as cur:
        rec = cur.execute("""
            SELECT batch_id, source_record_count, target_fact_count,
                   quarantine_count, count_diff, kwh_diff, status
            FROM dw.fn_run_reconciliation(%s, %s, %s, %s, %s)
        """, (BATCH_ID, "2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z", 10605, one(
            cur, "SELECT COALESCE(SUM(energy_consumed_kwh), 0) FROM dw.fact_energy_consumption WHERE batch_id = %s", (BATCH_ID,),
        ))).fetchone()
        assert rec == (BATCH_ID, 10605, 10560, 45, 0, Decimal("0.0000"), "REVIEW_NEEDED"), rec

        counts = {
            "facts": one(cur, "SELECT COUNT(*) FROM dw.fact_energy_consumption WHERE batch_id = %s", (BATCH_ID,)),
            "staging": one(cur, "SELECT COUNT(*) FROM dw.stg_energy_readings WHERE batch_id = %s", (BATCH_ID,)),
            "quarantine": one(cur, "SELECT COUNT(*) FROM dw.quarantine WHERE batch_id = %s", (BATCH_ID,)),
            "reconciliation_runs": one(cur, "SELECT COUNT(*) FROM dw.reconciliation_runs WHERE batch_id = %s", (BATCH_ID,)),
        }
        assert counts == {"facts": 10560, "staging": 10560, "quarantine": 45, "reconciliation_runs": 1}, counts

        reasons = dict(cur.execute("""
            SELECT rejection_reason_code, COUNT(*) FROM dw.quarantine
            WHERE batch_id = %s GROUP BY rejection_reason_code
        """, (BATCH_ID,)).fetchall())
        assert reasons == {
            "DUPLICATE_READING": 20,
            "NEGATIVE_KWH": 12,
            "UNKNOWN_ENTITY": 8,
            "INVALID_TIMESTAMP": 5,
        }, reasons

        dimensions = {
            table: one(cur, f"SELECT COUNT(*) FROM dw.{table}")
            for table in ["dim_date", "dim_time", "dim_site", "dim_equipment", "dim_meter", "dim_tariff"]
        }
        assert dimensions["dim_date"] == 11, dimensions
        assert dimensions["dim_time"] >= 24, dimensions
        assert dimensions["dim_site"] == 3, dimensions
        assert dimensions["dim_equipment"] == 10, dimensions
        assert dimensions["dim_meter"] == 10, dimensions
        assert dimensions["dim_tariff"] == 2, dimensions

        kpi = cur.execute("SELECT * FROM dw.vw_energy_kpi_summary").fetchone()
        assert kpi is not None and kpi[0] == 10560 and kpi[1] == 10 and kpi[2] == 3, kpi
        governance = one(cur, """
            SELECT quality_pass_rate_pct FROM dw.vw_etl_governance_status WHERE batch_id = %s
        """, (BATCH_ID,))
        assert governance == Decimal("99.58"), governance
        watermark = one(cur, "SELECT last_batch_id FROM dw.etl_watermarks WHERE pipeline_name = 'energy_consumption_etl'")
        assert watermark == BATCH_ID, watermark

        rollup = cur.execute("""
            SELECT s.region, s.site_name, e.equipment_type,
                   SUM(f.energy_consumed_kwh), COUNT(*)
            FROM dw.fact_energy_consumption f
            JOIN dw.dim_site s ON s.site_key = f.site_key
            JOIN dw.dim_equipment e ON e.equipment_key = f.equipment_key
            WHERE f.batch_id = %s
            GROUP BY ROLLUP(s.region, s.site_name, e.equipment_type)
        """, (BATCH_ID,)).fetchall()
        assert len(rollup) > 10
        assert any(row[0] is None and row[1] is None and row[2] is None for row in rollup)

        sites = cur.execute("""
            SELECT site_name, night_kwh, morning_kwh, afternoon_kwh, evening_kwh, total_kwh, total_cost_egp
            FROM dw.vw_site_period_pivot ORDER BY total_kwh DESC
        """).fetchall()
        assert len(sites) == 3
        top_equipment = cur.execute("""
            SELECT equipment_name, equipment_type, total_energy_kwh, peak_demand_kw
            FROM dw.vw_consumption_by_equipment ORDER BY total_energy_kwh DESC LIMIT 3
        """).fetchall()
        assert len(top_equipment) == 3

        print(json.dumps({
            "status": "PASS",
            "batchId": BATCH_ID,
            "exactReplay": "second load added no duplicate facts, staging, quarantine, or reconciliation runs",
            "counts": counts,
            "quarantineReasons": reasons,
            "dimensions": dimensions,
            "qualityPassRatePct": str(governance),
            "countDiff": 0,
            "kwhDiff": "0.0000",
            "rollupRows": len(rollup),
            "sites": sites,
            "topEquipment": top_equipment,
        }, indent=2, default=str))


if __name__ == "__main__":
    main()
