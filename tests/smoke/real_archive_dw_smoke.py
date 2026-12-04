#!/usr/bin/env python3
"""Verify measured-archive PostgreSQL → ETL → DW lineage after exact batch replay."""
from __future__ import annotations

import json
import os
from decimal import Decimal

import psycopg

REAL_SOURCES = ("uci-sceaux-json", "london-lcl-csv", "ausgrid-nsw-json")


def one(cur, sql, params=()):
    row = cur.execute(sql, params).fetchone()
    assert row is not None, sql
    return row[0]


def main() -> None:
    dsn = os.environ["POSTGRES_DSN"]
    batch = os.environ.get("REAL_DW_BATCH_ID", "ETL-REAL-ARCHIVE")
    expected = os.getenv("EXPECTED_REAL_EVENTS")
    with psycopg.connect(dsn) as conn, conn.cursor() as cur:
        rec = cur.execute("""
            SELECT source_record_count, target_fact_count, quarantine_count,
                   count_diff, kwh_diff, status
            FROM dw.reconciliation_runs WHERE batch_id = %s
        """, (batch,)).fetchone()
        assert rec is not None, "Run the real archive ETL batch first"
        source_count, facts, quarantine, count_diff, kwh_diff, status = rec
        assert source_count > 0 and facts == source_count and quarantine == 0, rec
        assert count_diff == 0 and kwh_diff == Decimal("0.0000") and status == "MATCHED", rec
        if expected:
            assert source_count == int(expected), (source_count, expected)
        assert one(cur, "SELECT COUNT(*) FROM dw.reconciliation_runs WHERE batch_id=%s", (batch,)) == 1
        assert one(cur, "SELECT COUNT(*) FROM dw.stg_energy_readings WHERE batch_id=%s", (batch,)) == source_count

        counts = dict(cur.execute("""
            SELECT source_system, COUNT(*) FROM dw.stg_energy_readings
            WHERE batch_id=%s GROUP BY source_system
        """, (batch,)).fetchall())
        assert set(counts) == set(REAL_SOURCES), counts
        assert all(value > 0 for value in counts.values()), counts

        # Staging reading IDs map to the same operational values: ETL did not manufacture measures.
        mismatch = one(cur, """
            SELECT COUNT(*) FROM dw.stg_energy_readings s
            JOIN op.energy_readings r ON r.reading_id=s.source_reading_id
            WHERE s.batch_id=%s AND (
              s.energy_kwh IS DISTINCT FROM r.energy_kwh OR
              s.power_w IS DISTINCT FROM r.power_w OR
              s.voltage_v IS DISTINCT FROM r.voltage_v OR
              s.current_a IS DISTINCT FROM r.current_a OR
              s.reading_timestamp_utc IS DISTINCT FROM r.reading_timestamp_utc)
        """, (batch,))
        assert mismatch == 0, mismatch

        null_costs = one(cur, """
            SELECT COUNT(*) FROM dw.fact_energy_consumption
            WHERE batch_id=%s AND cost_amount_egp IS NOT NULL
        """, (batch,))
        assert null_costs == 0, "Foreign archive rows must not receive an invented EGP cost"

        london_non_null = one(cur, """
            SELECT COUNT(*) FROM dw.stg_energy_readings
            WHERE batch_id=%s AND source_system='london-lcl-csv'
              AND (power_w IS NOT NULL OR voltage_v IS NOT NULL OR current_a IS NOT NULL)
        """, (batch,))
        assert london_non_null == 0, london_non_null
        archive_measured = one(cur, """
            SELECT COUNT(*) FROM op.telemetry_sources
            WHERE source_id=ANY(%s) AND measurement_origin='MEASURED_ARCHIVE'
              AND provenance_url IS NOT NULL AND license_name IS NOT NULL
        """, (list(REAL_SOURCES),))
        assert archive_measured == 3

        original_vs_received = one(cur, """
            SELECT COUNT(*) FROM op.energy_readings r
            JOIN op.telemetry_events e ON e.reading_id=r.reading_id
            WHERE r.source_id=ANY(%s) AND e.processing_status='ACCEPTED'
              AND r.reading_timestamp_utc < e.received_at_utc
        """, (list(REAL_SOURCES),))
        assert original_vs_received >= source_count, (original_vs_received, source_count)

        dimensions = {
            "sites": one(cur, "SELECT COUNT(*) FROM dw.dim_site"),
            "equipment": one(cur, "SELECT COUNT(*) FROM dw.dim_equipment"),
            "meters": one(cur, "SELECT COUNT(*) FROM dw.dim_meter"),
            "tariffs": one(cur, "SELECT COUNT(*) FROM dw.dim_tariff"),
        }
        assert dimensions == {"sites": 6, "equipment": 36, "meters": 36, "tariffs": 3}, dimensions
        by_site = dict(cur.execute("""
            SELECT s.city, COUNT(*) FROM dw.fact_energy_consumption f
            JOIN dw.dim_site s ON s.site_key=f.site_key
            WHERE f.batch_id=%s GROUP BY s.city
        """, (batch,)).fetchall())
        assert set(by_site) == {"Sceaux", "London", "New South Wales"}, by_site

        print(json.dumps({
            "status": "PASS",
            "batchId": batch,
            "classification": "archived real measurements; finite replay; not live physical devices",
            "sourceEvents": counts,
            "facts": facts,
            "quarantine": quarantine,
            "countDiff": count_diff,
            "kwhDiff": str(kwh_diff),
            "exactReplayRuns": 1,
            "foreignEgpCosts": null_costs,
            "londonFabricatedChannels": london_non_null,
            "originalMeasurementBeforeReplayReception": original_vs_received,
            "dimensions": dimensions,
            "factsByActualGeography": by_site,
        }, indent=2, default=str))


if __name__ == "__main__":
    main()
