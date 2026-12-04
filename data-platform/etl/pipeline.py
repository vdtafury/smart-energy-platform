"""
PostgreSQL 16 Batch ETL Pipeline Runner (ADR-0003 & ADR-0005).
Reads incrementally from op.vw_etl_energy_readings_extract (or synthetic CSV),
runs pure quality/tariff transforms, loads dw.dim_* + dw.fact_energy_consumption + dw.quarantine
in set-based SQL transactions, advances dw.etl_watermarks, and invokes dw.fn_run_reconciliation.
"""

from __future__ import annotations

import argparse
import csv
import logging
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Iterable, List

from transform import CleanFactRow, QuarantineRow, transform_and_validate_batch

logging.basicConfig(
    level=os.getenv("ETL_LOG_LEVEL", "INFO"),
    format="%(asctime)s level=%(levelname)s service=dw-etl msg=%(message)s",
)
log = logging.getLogger("dw-etl")


def load_into_postgres(
    dsn: str,
    batch_id: str,
    clean_rows: List[CleanFactRow],
    quarantine_rows: List[QuarantineRow],
    source_count: int,
    window_start_utc: str,
    window_end_utc: str,
) -> Dict[str, object]:
    import psycopg  # Deferred import so unit tests run without requiring psycopg locally

    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            # 1. Upsert conformed Date & Time dimensions from batch
            unique_dates = {
                (
                    r.date_key,
                    r.reading_timestamp_utc.date(),
                    r.reading_timestamp_utc.day,
                    r.reading_timestamp_utc.month,
                    r.reading_timestamp_utc.strftime("%B"),
                    (r.reading_timestamp_utc.month - 1) // 3 + 1,
                    r.reading_timestamp_utc.year,
                    r.reading_timestamp_utc.isoweekday(),
                    r.reading_timestamp_utc.strftime("%A"),
                    r.reading_timestamp_utc.weekday() in (4, 5),
                )
                for r in clean_rows
            }
            cur.executemany(
                """
                INSERT INTO dw.dim_date (date_key, full_date, day_num, month_num, month_name,
                                         quarter_num, year_num, day_of_week, day_name, is_weekend)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (date_key) DO NOTHING
                """,
                list(unique_dates),
            )

            unique_times = {
                (
                    r.time_key,
                    r.reading_timestamp_utc.strftime("%H:%M:00"),
                    r.hour_num,
                    r.reading_timestamp_utc.minute,
                    r.day_period,
                    r.tariff_id == 2,
                )
                for r in clean_rows
            }
            cur.executemany(
                """
                INSERT INTO dw.dim_time (time_key, full_time, hour_num, minute_num, day_period, is_peak_hour)
                VALUES (%s,%s,%s,%s,%s,%s)
                ON CONFLICT (time_key) DO NOTHING
                """,
                list(unique_times),
            )

            # 2. Sync operational masters into conformed dimensions (idempotent upsert)
            cur.execute("""
                INSERT INTO dw.dim_site (source_site_id, site_code, site_name, city, region, is_active)
                SELECT site_id, site_code, site_name, city, region, is_active FROM op.sites
                ON CONFLICT (source_site_id) DO UPDATE SET
                    site_name = EXCLUDED.site_name, city = EXCLUDED.city, region = EXCLUDED.region, is_active = EXCLUDED.is_active
            """)
            cur.execute("""
                INSERT INTO dw.dim_equipment (source_equipment_id, equipment_code, equipment_name, equipment_type, rated_power_kw, site_name, is_active)
                SELECT e.equipment_id, e.equipment_code, e.equipment_name, e.equipment_type, e.rated_power_kw, s.site_name, e.is_active
                FROM op.equipment e INNER JOIN op.sites s ON e.site_id = s.site_id
                ON CONFLICT (source_equipment_id) DO UPDATE SET
                    equipment_name = EXCLUDED.equipment_name, rated_power_kw = EXCLUDED.rated_power_kw, is_active = EXCLUDED.is_active
            """)
            cur.execute("""
                INSERT INTO dw.dim_meter (source_meter_id, meter_code, meter_type, unit_of_measure, is_active)
                SELECT meter_id, meter_code, meter_type, unit_of_measure, is_active FROM op.meters
                ON CONFLICT (source_meter_id) DO UPDATE SET meter_type = EXCLUDED.meter_type, is_active = EXCLUDED.is_active
            """)
            cur.execute("""
                INSERT INTO dw.dim_tariff (source_tariff_id, tariff_code, tariff_name, tariff_type, rate_per_kwh, currency_code, effective_from, effective_to)
                SELECT tariff_id, tariff_code, tariff_name, tariff_type, rate_per_kwh, currency_code, effective_from, effective_to FROM op.tariffs
                ON CONFLICT (source_tariff_id) DO UPDATE SET rate_per_kwh = EXCLUDED.rate_per_kwh, effective_to = EXCLUDED.effective_to
            """)

            # 3. Reset only this batch's transient/audit inputs before replay.
            # Facts and watermarks remain durable; a failed replay rolls back to
            # the prior committed batch state. Exact reruns therefore cannot
            # duplicate staging/quarantine rows or distort reconciliation.
            cur.execute("DELETE FROM dw.stg_energy_readings WHERE batch_id = %s", (batch_id,))
            cur.execute("DELETE FROM dw.quarantine WHERE batch_id = %s", (batch_id,))
            if quarantine_rows:
                cur.executemany(
                    """
                    INSERT INTO dw.quarantine (batch_id, source_system, raw_reading_id, raw_site_id,
                        raw_equipment_id, raw_meter_id, raw_timestamp, raw_energy_kwh,
                        rejection_reason_code, rejection_details)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    """,
                    [
                        (
                            q.batch_id, q.source_system, q.raw_reading_id, q.raw_site_id,
                            q.raw_equipment_id, q.raw_meter_id, q.raw_timestamp, q.raw_energy_kwh,
                            q.rejection_reason_code, q.rejection_details,
                        )
                        for q in quarantine_rows
                    ],
                )

            # 4. Batch-scoped staging + set-based Fact load with surrogate key resolution
            cur.executemany(
                """
                INSERT INTO dw.stg_energy_readings (batch_id, source_system, source_reading_id,
                    source_site_id, source_equipment_id, source_meter_id, reading_timestamp_utc,
                    voltage_v, current_a, power_w, energy_kwh)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """,
                [
                    (
                        batch_id, r.source_id, r.source_reading_id, r.site_id, r.equipment_id,
                        r.meter_id, r.reading_timestamp_utc, r.voltage_v, r.current_a,
                        r.power_w, r.energy_consumed_kwh,
                    )
                    for r in clean_rows
                ],
            )

            cur.execute(
                """
                INSERT INTO dw.fact_energy_consumption (
                    source_reading_id, date_key, time_key, site_key, equipment_key, meter_key, tariff_key,
                    energy_consumed_kwh, power_w, voltage_v, current_a, cost_amount_egp, batch_id
                )
                SELECT
                    s.source_reading_id,
                    CAST(TO_CHAR(s.reading_timestamp_utc AT TIME ZONE 'UTC', 'YYYYMMDD') AS INT),
                    CAST(TO_CHAR(s.reading_timestamp_utc AT TIME ZONE 'UTC', 'HH24MI') AS INT),
                    ds.site_key,
                    de.equipment_key,
                    dm.meter_key,
                    dt.tariff_key,
                    s.energy_kwh,
                    s.power_w,
                    s.voltage_v,
                    s.current_a,
                    CASE WHEN s.source_site_id IN (4, 5, 6) THEN NULL
                         ELSE ROUND(s.energy_kwh * dt.rate_per_kwh, 4) END,
                    s.batch_id
                FROM dw.stg_energy_readings s
                INNER JOIN dw.dim_site ds      ON ds.source_site_id = s.source_site_id
                INNER JOIN dw.dim_equipment de ON de.source_equipment_id = s.source_equipment_id
                INNER JOIN dw.dim_meter dm     ON dm.source_meter_id = s.source_meter_id
                INNER JOIN dw.dim_tariff dt    ON dt.source_tariff_id = CASE
                    WHEN s.source_site_id IN (4, 5, 6) THEN 3
                    WHEN EXTRACT(HOUR FROM (s.reading_timestamp_utc AT TIME ZONE 'UTC')) BETWEEN 12 AND 21 THEN 2 ELSE 1 END
                WHERE s.batch_id = %s
                ON CONFLICT (source_reading_id) DO NOTHING
                """,
                (batch_id,),
            )

            # 5. Advance watermark & run mathematical reconciliation
            if clean_rows:
                max_ts = max(r.reading_timestamp_utc for r in clean_rows)
                max_id = max(r.source_reading_id for r in clean_rows)
                cur.execute(
                    "CALL dw.sp_update_watermark(%s, %s, %s, %s)",
                    ("energy_consumption_etl", max_ts, max_id, batch_id),
                )

            source_valid_kwh = sum((r.energy_consumed_kwh for r in clean_rows), 0)
            cur.execute(
                "SELECT * FROM dw.fn_run_reconciliation(%s, %s, %s, %s, %s)",
                (batch_id, window_start_utc, window_end_utc, source_count, source_valid_kwh),
            )
            rec = cur.fetchone()
            conn.commit()
            return {
                "batch_id": rec[0], "source_record_count": rec[1], "target_fact_count": rec[2],
                "quarantine_count": rec[3], "count_diff": rec[4], "kwh_diff": str(rec[5]), "status": rec[6],
            }


def read_csv_rows(path: Path) -> List[Dict[str, str]]:
    with path.open("r", encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def main() -> None:
    parser = argparse.ArgumentParser(description="Run Smart Energy Batch ETL Pipeline.")
    parser.add_argument("--csv", type=Path, required=True, help="Input CSV source path")
    parser.add_argument("--batch-id", default=f"ETL-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')}")
    parser.add_argument("--dry-run", action="store_true", help="Run transforms + reconciliation without DB connection")
    args = parser.parse_args()

    raw_rows: Iterable[Dict[str, str]] = read_csv_rows(args.csv)
    clean, quarantine, rec = transform_and_validate_batch(raw_rows, batch_id=args.batch_id, source_system="historian-csv")

    log.info(
        "event=etl_transform_complete batchId=%s source=%d clean=%d quarantined=%d countDiff=%d kwhDiff=%s status=%s",
        rec.batch_id, rec.source_record_count, rec.target_fact_count, rec.quarantine_count,
        rec.count_diff, rec.kwh_diff, rec.status,
    )

    if not args.dry_run:
        dsn = os.getenv("POSTGRES_DSN")
        if not dsn:
            raise RuntimeError("Set POSTGRES_DSN env var or pass --dry-run.")
        db_rec = load_into_postgres(
            dsn, args.batch_id, clean, quarantine,
            rec.source_record_count, rec.window_start_utc, rec.window_end_utc,
        )
        log.info("event=etl_postgres_loaded reconciliation=%s", db_rec)


if __name__ == "__main__":
    main()
