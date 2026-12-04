#!/usr/bin/env python3
"""Export the stable operational ETL projection to its documented CSV contract.

Use --source repeatedly to select real archive adapters. This reads PostgreSQL;
it does not reinterpret measurements or replace replay timestamps with load time.
"""
from __future__ import annotations

import argparse
import csv
import os
from pathlib import Path

import psycopg

COLUMNS = [
    "reading_id", "meter_id", "meter_code", "meter_type", "unit_of_measure",
    "equipment_id", "equipment_code", "equipment_name", "equipment_type", "rated_power_kw",
    "site_id", "site_code", "site_name", "city", "region", "reading_timestamp_utc",
    "voltage_v", "current_a", "power_w", "energy_kwh", "created_at_utc", "source_id", "source_event_id",
]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--source", action="append", help="Source adapter ID; repeat for multiple sources")
    parser.add_argument("--dsn", default=os.getenv("POSTGRES_DSN"))
    args = parser.parse_args()
    if not args.dsn:
        parser.error("Set POSTGRES_DSN or pass --dsn")
    where = "WHERE source_id = ANY(%s)" if args.source else ""
    params = (args.source,) if args.source else ()
    with psycopg.connect(args.dsn) as conn:
        rows = conn.execute(
            f"SELECT {', '.join(COLUMNS)} FROM op.vw_etl_energy_readings_extract "
            f"{where} ORDER BY reading_id", params,
        ).fetchall()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        # Pure transform input names; metadata columns remain available for audit.
        writer.writerow(["source_reading_id", "site_id", "equipment_id", "meter_id",
                         "reading_timestamp_utc", "voltage_v", "current_a", "power_w", "energy_kwh",
                         "source_id", "source_event_id", "meter_code", "site_code", "city", "region"])
        for row in rows:
            values = dict(zip(COLUMNS, row))
            writer.writerow([values[column] for column in (
                "reading_id", "site_id", "equipment_id", "meter_id", "reading_timestamp_utc",
                "voltage_v", "current_a", "power_w", "energy_kwh", "source_id", "source_event_id",
                "meter_code", "site_code", "city", "region",
            )])
    print(f"Exported {len(rows)} operational readings to {args.output}")


if __name__ == "__main__":
    main()
