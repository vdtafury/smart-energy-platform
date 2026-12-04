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
        window = cur.execute("""
            SELECT window_start_utc, window_end_utc
            FROM dw.reconciliation_runs WHERE batch_id = %s
        """, (BATCH_ID,)).fetchone()
        assert window is not None, "Run the ETL batch before the smoke test"
        rec = cur.execute("""
            SELECT batch_id, source_record_count, target_fact_count,
                   quarantine_count, count_diff, kwh_diff, status
            FROM dw.fn_run_reconciliation(%s, %s, %s, %s, %s)
        """, (BATCH_ID, window[0], window[1], 10605, one(
            cur, "SELECT COALESCE(SUM(energy_consumed_kwh), 0) FROM dw.fact_energy_consumption WHERE batch_id = %s", (BATCH_ID,),
        ))).fetchone()
        assert rec == (BATCH_ID, 10605, 10560, 45, 0, Decimal("0.0000"), "REVIEW_NEEDED"), rec
        assert str(window[0]) == "2026-11-20 00:00:00+00:00", window
        assert str(window[1]) == "2026-11-30 23:45:00+00:00", window

        counts = {
            "facts": one(cur, "SELECT COUNT(*) FROM dw.fact_energy_consumption WHERE batch_id = %s", (BATCH_ID,)),
            "staging": one(cur, "SELECT COUNT(*) FROM dw.stg_energy_readings WHERE batch_id = %s", (BATCH_ID,)),
            "quarantine": one(cur, "SELECT COUNT(*) FROM dw.quarantine WHERE batch_id = %s", (BATCH_ID,)),
            "reconciliation_runs": one(cur, "SELECT COUNT(*) FROM dw.reconciliation_runs WHERE batch_id = %s", (BATCH_ID,)),
        }
        assert counts == {"facts": 10560, "staging": 10560, "quarantine": 45, "reconciliation_runs": 1}, counts
        source_labels = {
            "staging": one(cur, "SELECT DISTINCT source_system FROM dw.stg_energy_readings WHERE batch_id = %s", (BATCH_ID,)),
            "quarantine": one(cur, "SELECT DISTINCT source_system FROM dw.quarantine WHERE batch_id = %s", (BATCH_ID,)),
        }
        assert source_labels == {"staging": "historian-csv", "quarantine": "historian-csv"}, source_labels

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
        assert dimensions["dim_site"] == 6, dimensions
        assert dimensions["dim_equipment"] == 36, dimensions
        assert dimensions["dim_meter"] == 36, dimensions
        assert dimensions["dim_tariff"] == 3, dimensions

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
        assert len(rollup) == 15
        grand_total = next(row for row in rollup if row[0] is None and row[1] is None and row[2] is None)
        assert grand_total[3] == Decimal("66107.8070") and grand_total[4] == 10560, grand_total

        drilldown = cur.execute("""
            SELECT d.year_num, d.month_name, d.full_date, tm.day_period, tm.hour_num,
                   SUM(f.energy_consumed_kwh), MAX(f.power_w) / 1000.0, SUM(f.cost_amount_egp)
            FROM dw.fact_energy_consumption f
            JOIN dw.dim_date d ON d.date_key = f.date_key
            JOIN dw.dim_time tm ON tm.time_key = f.time_key
            WHERE f.batch_id = %s
            GROUP BY d.year_num, d.month_name, d.full_date, tm.day_period, tm.hour_num
        """, (BATCH_ID,)).fetchall()
        assert len(drilldown) == 264, len(drilldown)
        assert sum((row[5] for row in drilldown), Decimal(0)) == Decimal("66107.8070")

        peak_slice = cur.execute("""
            SELECT s.site_name, e.equipment_name, SUM(f.energy_consumed_kwh), SUM(f.cost_amount_egp)
            FROM dw.fact_energy_consumption f
            JOIN dw.dim_site s ON s.site_key = f.site_key
            JOIN dw.dim_equipment e ON e.equipment_key = f.equipment_key
            JOIN dw.dim_tariff tf ON tf.tariff_key = f.tariff_key
            WHERE f.batch_id = %s AND tf.tariff_type = 'PEAK'
            GROUP BY s.site_name, e.equipment_name
        """, (BATCH_ID,)).fetchall()
        assert len(peak_slice) == 10
        assert sum((row[2] for row in peak_slice), Decimal(0)) == Decimal("31982.8425")
        assert round(sum((row[3] for row in peak_slice), Decimal(0)), 2) == Decimal("103944.29")

        dice = cur.execute("""
            SELECT s.city, e.equipment_type, tm.day_period, SUM(f.energy_consumed_kwh)
            FROM dw.fact_energy_consumption f
            JOIN dw.dim_site s ON s.site_key = f.site_key
            JOIN dw.dim_equipment e ON e.equipment_key = f.equipment_key
            JOIN dw.dim_time tm ON tm.time_key = f.time_key
            WHERE f.batch_id = %s AND s.city IN ('Cairo', 'Alexandria')
              AND e.equipment_type IN ('HVAC', 'Machinery')
              AND tm.day_period IN ('Afternoon', 'Evening')
            GROUP BY s.city, e.equipment_type, tm.day_period
        """, (BATCH_ID,)).fetchall()
        assert len(dice) == 6

        grouping_sets = cur.execute("""
            SELECT s.site_name, tf.tariff_type, tm.day_period, SUM(f.energy_consumed_kwh)
            FROM dw.fact_energy_consumption f
            JOIN dw.dim_site s ON s.site_key = f.site_key
            JOIN dw.dim_tariff tf ON tf.tariff_key = f.tariff_key
            JOIN dw.dim_time tm ON tm.time_key = f.time_key
            WHERE f.batch_id = %s
            GROUP BY GROUPING SETS ((s.site_name, tf.tariff_type), (s.site_name, tm.day_period), (tf.tariff_type), ())
        """, (BATCH_ID,)).fetchall()
        grouping_grand_total = [row for row in grouping_sets if row[0] is None and row[1] is None and row[2] is None]
        assert len(grouping_grand_total) == 1 and grouping_grand_total[0][3] == Decimal("66107.8070")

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
            "sourceLabels": source_labels,
            "quarantineReasons": reasons,
            "dimensions": dimensions,
            "qualityPassRatePct": str(governance),
            "countDiff": 0,
            "kwhDiff": "0.0000",
            "rollupRows": len(rollup),
            "drilldownRows": len(drilldown),
            "peakSliceRows": len(peak_slice),
            "diceRows": len(dice),
            "groupingSetsRows": len(grouping_sets),
            "sites": sites,
            "topEquipment": top_equipment,
        }, indent=2, default=str))


if __name__ == "__main__":
    main()
