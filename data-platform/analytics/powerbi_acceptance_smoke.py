#!/usr/bin/env python3
"""SQL acceptance gate for the canonical Power BI import snapshot.

This proves the PostgreSQL side of Task 7 only. A green result does not prove
that Power BI Desktop opened/refreshed/rendered the PBIP or saved a valid PBIX.
"""
from __future__ import annotations

import json
import os
from decimal import Decimal

import psycopg

BATCH_ID = os.environ.get("DW_SMOKE_BATCH_ID", "DW-LOCAL-10K-20261203-A")


def one(cur, sql: str, params: tuple = ()):
    row = cur.execute(sql, params).fetchone()
    assert row is not None, sql
    return row[0]


def main() -> None:
    dsn = os.environ["POSTGRES_DSN"]
    with psycopg.connect(dsn) as conn, conn.cursor() as cur:
        governance = cur.execute("""
            SELECT source_record_count, target_fact_count, quarantine_count,
                   count_diff, kwh_diff, status, quality_pass_rate_pct
            FROM dw.vw_etl_governance_status WHERE batch_id = %s
        """, (BATCH_ID,)).fetchone()
        assert governance is not None, f"No reconciliation evidence for {BATCH_ID}"
        source_rows, fact_rows, quarantine_rows, count_diff, kwh_diff, status, quality = governance
        assert (source_rows, fact_rows, quarantine_rows) == (10605, 10560, 45), governance
        assert fact_rows + quarantine_rows == source_rows
        assert count_diff == 0 and kwh_diff == Decimal("0.0000"), governance
        assert quality == Decimal("99.58") and status == "REVIEW_NEEDED", governance

        totals = cur.execute("""
            SELECT SUM(f.energy_consumed_kwh), SUM(f.cost_amount_egp),
                   MAX(f.power_w) / 1000.0,
                   SUM(CASE WHEN tf.tariff_type = 'PEAK' THEN f.energy_consumed_kwh ELSE 0 END),
                   SUM(CASE WHEN tf.tariff_type = 'PEAK' THEN f.cost_amount_egp ELSE 0 END)
            FROM dw.fact_energy_consumption f
            JOIN dw.dim_tariff tf ON tf.tariff_key = f.tariff_key
            WHERE f.batch_id = %s
        """, (BATCH_ID,)).fetchone()
        assert totals is not None
        energy, cost, peak_kw, peak_energy, peak_cost = totals
        assert energy == Decimal("66107.8070"), energy
        assert round(cost, 2) == Decimal("167075.49"), cost
        assert round(peak_kw, 4) == Decimal("88.1781"), peak_kw
        assert round(peak_energy, 4) == Decimal("31982.8425"), peak_energy
        assert round(peak_cost, 2) == Decimal("103944.29"), peak_cost
        peak_energy_pct = round(peak_energy * 100 / energy, 2)
        peak_cost_pct = round(peak_cost * 100 / cost, 2)
        assert peak_energy_pct == Decimal("48.38"), peak_energy_pct
        assert peak_cost_pct == Decimal("62.21"), peak_cost_pct

        quarantine = dict(cur.execute("""
            SELECT rejection_reason_code, COUNT(*) FROM dw.quarantine
            WHERE batch_id = %s GROUP BY rejection_reason_code
        """, (BATCH_ID,)).fetchall())
        assert quarantine == {
            "DUPLICATE_READING": 20, "NEGATIVE_KWH": 12,
            "UNKNOWN_ENTITY": 8, "INVALID_TIMESTAMP": 5,
        }, quarantine
        active_meters = one(cur, """
            SELECT COUNT(DISTINCT meter_key) FROM dw.fact_energy_consumption WHERE batch_id = %s
        """, (BATCH_ID,))
        # The snapshot contains 36 registered meters but readings from 10 of them.
        assert active_meters == 10, active_meters

        print(json.dumps({
            "status": "PASS_POSTGRESQL_ACCEPTANCE",
            "batchId": BATCH_ID,
            "sourceRows": source_rows,
            "validFactRows": fact_rows,
            "quarantineRows": quarantine_rows,
            "totalEnergyKwh": str(energy),
            "totalCostEgp": str(cost),
            "peakDemandKw": str(peak_kw),
            "peakTariffEnergySharePct": str(peak_energy_pct),
            "peakTariffCostSharePct": str(peak_cost_pct),
            "qualityPassRatePct": str(quality),
            "countDiff": count_diff,
            "kwhDiff": str(kwh_diff),
            "reconciliationStatus": status,
            "activeMeters": active_meters,
            "quarantineReasons": quarantine,
            "evidenceBoundary": "Canonical PostgreSQL only; Power BI Desktop open/refresh/render and Service publication were not executed",
        }, indent=2))


if __name__ == "__main__":
    main()
