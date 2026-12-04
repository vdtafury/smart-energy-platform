#!/usr/bin/env python3
"""Replay public, archived meter measurements through the real ingestion API.

This is finite historical replay, NOT a connection to presently operating meters.
Raw sample values, original interval timestamps and source event IDs are retained.
Only explicitly documented unit/interval derivations are performed.
"""
from __future__ import annotations

import argparse
import csv
import getpass
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path
from typing import Iterable
from zoneinfo import ZoneInfo

FIXTURE_DIR = Path(__file__).resolve().parent / "fixtures" / "real"
MANIFEST_PATH = FIXTURE_DIR / "manifest.json"
SOURCE_IDS = ("uci-sceaux-json", "london-lcl-csv", "ausgrid-nsw-json")


@dataclass(frozen=True)
class ReplayEvent:
    source_id: str
    content_type: str
    body: bytes
    source_event_id: str
    meter_id: int
    reading_timestamp_utc: str


def _utc(local_text: str, fmt: str, zone: str) -> str:
    # Source files may carry seven fractional digits; Python accepts at most six.
    if "%f" in fmt and "." in local_text:
        prefix, fraction = local_text.rsplit(".", 1)
        local_text = f"{prefix}.{fraction[:6]}"
    local = datetime.strptime(local_text, fmt).replace(tzinfo=ZoneInfo(zone))
    return local.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def _json(payload: dict) -> bytes:
    return json.dumps(payload, separators=(",", ":"), ensure_ascii=True).encode("utf-8")


def _event(source: str, content_type: str, body: bytes, event_id: str,
           meter_id: int, timestamp: str) -> ReplayEvent:
    return ReplayEvent(source, content_type, body, event_id, meter_id, timestamp)


def sceaux_events(fixture_dir: Path = FIXTURE_DIR) -> Iterable[ReplayEvent]:
    """UCI semicolon text: one raw row fans out to main + three measured submeters."""
    path = fixture_dir / "sceaux-uci-minute-sample.txt"
    with path.open(encoding="utf-8") as handle:
        reader = csv.DictReader(handle, delimiter=";")
        for row_number, row in enumerate(reader, start=1):
            local_text = f"{row['Date']} {row['Time']}"
            timestamp = _utc(local_text, "%d/%m/%Y %H:%M:%S", "Europe/Paris")
            stamp = timestamp.replace("-", "").replace(":", "")
            if row["Global_active_power"] != "?":
                active_kw = Decimal(row["Global_active_power"])
                payload = {
                    "event_id": f"UCI-{stamp}-MAIN",
                    "meter_id": 201,
                    "timestamp": timestamp,
                    "voltage": row["Voltage"],
                    "current": row["Global_intensity"],
                    "power_w": str(active_kw * 1000),
                    # Derived interval energy: measured mean kW × 1/60 hour.
                    "energy_kwh": str(active_kw / Decimal(60)),
                }
                yield _event("uci-sceaux-json", "application/json", _json(payload),
                             payload["event_id"], 201, timestamp)
            for offset, field in enumerate(("Sub_metering_1", "Sub_metering_2", "Sub_metering_3"), start=202):
                if row[field] == "?":
                    continue
                measured_wh = Decimal(row[field])
                event_id = f"UCI-{stamp}-SUB{offset - 201}"
                payload = {
                    "event_id": event_id,
                    "meter_id": offset,
                    "timestamp": timestamp,
                    # Measured watt-hours per minute; voltage/current unmeasured.
                    "energy_kwh": str(measured_wh / Decimal(1000)),
                    # Derived average W: measured Wh × 60 minutes/hour.
                    "power_w": str(measured_wh * 60),
                }
                yield _event("uci-sceaux-json", "application/json", _json(payload),
                             event_id, offset, timestamp)


def london_events(fixture_dir: Path = FIXTURE_DIR) -> Iterable[ReplayEvent]:
    """Low Carbon London source CSV; power, voltage and current were not supplied."""
    ids = sorted(_london_meter_ids(fixture_dir))
    meter_by_household = {household: 301 + index for index, household in enumerate(ids)}
    path = fixture_dir / "london-lcl-halfhour-sample.csv"
    with path.open(newline="", encoding="utf-8-sig") as handle:
        for row in csv.DictReader(handle):
            household = row["LCLid"]
            meter_id = meter_by_household[household]
            # LCL archive uses a fixed GMT clock; do not apply British Summer Time.
            timestamp = _utc(row["tstp"], "%Y-%m-%d %H:%M:%S.%f", "UTC")
            event_id = f"LCL-{household}-{timestamp}"
            header = "event_id,meter_code,timestamp,energy_kwh"
            values = f"{event_id},LCL-{household},{timestamp},{Decimal(row['energy(kWh/hh)'])}"
            body = f"{header}\n{values}\n".encode("utf-8")
            yield _event("london-lcl-csv", "text/csv", body, event_id, meter_id, timestamp)


def _london_meter_ids(fixture_dir: Path) -> set[str]:
    with (fixture_dir / "london-lcl-halfhour-sample.csv").open(newline="", encoding="utf-8-sig") as handle:
        return {row["LCLid"] for row in csv.DictReader(handle)}


def ausgrid_events(fixture_dir: Path = FIXTURE_DIR) -> Iterable[ReplayEvent]:
    """Ausgrid hourly processed CSV: measured half-hours aggregated by the mirror."""
    path = fixture_dir / "nsw-ausgrid-hourly-sample.csv"
    with path.open(newline="", encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            customer = int(row["customer"])
            meter_id = 401 + sorted(_ausgrid_customer_ids(fixture_dir)).index(customer)
            timestamp = _utc(row["timestamp"], "%Y-%m-%d %H:%M:%S", "Australia/Sydney")
            load_kw = Decimal(row["load_kw"])
            event_id = f"AUS-{customer}-{timestamp}-LOAD"
            payload = {
                "id": event_id,
                "meter": meter_id,
                "ts": timestamp,
                # Hourly mean kW and kWh/hour derived from measured half-hours.
                "w": str(load_kw * 1000),
                "kwh": str(load_kw),
            }
            yield _event("ausgrid-nsw-json", "application/json", _json(payload),
                         event_id, meter_id, timestamp)


def _ausgrid_customer_ids(fixture_dir: Path) -> set[int]:
    with (fixture_dir / "nsw-ausgrid-hourly-sample.csv").open(newline="", encoding="utf-8") as handle:
        return {int(row["customer"]) for row in csv.DictReader(handle)}


GENERATORS = {
    "uci-sceaux-json": sceaux_events,
    "london-lcl-csv": london_events,
    "ausgrid-nsw-json": ausgrid_events,
}


def verify_fixtures(fixture_dir: Path = FIXTURE_DIR) -> dict:
    manifest = json.loads((fixture_dir / "manifest.json").read_text(encoding="utf-8"))
    for name, expected in manifest["files"].items():
        path = fixture_dir / name
        actual = hashlib.sha256(path.read_bytes()).hexdigest()
        if actual != expected["sha256"]:
            raise RuntimeError(f"Fixture checksum mismatch for {name}: expected {expected['sha256']}, got {actual}")
        with path.open(encoding="utf-8") as handle:
            actual_rows = sum(1 for _ in handle) - 1
        if actual_rows != expected["data_rows"]:
            raise RuntimeError(f"Fixture row-count mismatch for {name}: {actual_rows}")
    return manifest


def load_events(source_id: str, fixture_dir: Path = FIXTURE_DIR) -> list[ReplayEvent]:
    return list(GENERATORS[source_id](fixture_dir))


def post_event(base_url: str, event: ReplayEvent, auth: str, timeout: float) -> dict:
    request = urllib.request.Request(
        f"{base_url.rstrip('/')}/api/v1/sources/{event.source_id}/events",
        data=event.body,
        method="POST",
        headers={
            "Content-Type": event.content_type,
            "Accept": "application/json",
            "Authorization": f"Basic {auth}",
            "User-Agent": "smart-energy-measured-archive-replay/1.0",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            result = json.loads(response.read().decode("utf-8"))
            return {
                "http_status": response.status,
                "source_id": event.source_id,
                "source_event_id": event.source_event_id,
                "meter_id": event.meter_id,
                "reading_timestamp_utc": event.reading_timestamp_utc,
                "processing_status": result.get("status"),
                "reading_id": result.get("readingId"),
                "triggered_alert_codes": result.get("triggeredAlertCodes", []),
            }
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"{event.source_id} {event.source_event_id}: HTTP {error.code}: {detail}") from error


def replay_source(source_id: str, args: argparse.Namespace, auth: str) -> list[dict]:
    events = load_events(source_id, args.fixture_dir)
    selected = events[args.skip:args.skip + args.max_events if args.max_events else None]
    results = []
    for event in selected:
        if args.dry_run:
            results.append({"source_id": source_id, "source_event_id": event.source_event_id,
                            "meter_id": event.meter_id, "reading_timestamp_utc": event.reading_timestamp_utc,
                            "processing_status": "DRY_RUN"})
        else:
            results.append(post_event(args.base_url, event, auth, args.timeout))
        if args.interval:
            time.sleep(args.interval)
    if args.verify_replay and selected:
        # Exact original meter/timestamp/event retry: must not create a second reading.
        event = selected[0]
        if args.dry_run:
            results.append({"source_id": source_id, "source_event_id": event.source_event_id,
                            "processing_status": "DRY_RUN_REPLAY"})
        else:
            retry = post_event(args.base_url, event, auth, args.timeout)
            if retry["processing_status"] != "DUPLICATE_IGNORED":
                raise RuntimeError(f"Exact replay was not idempotent for {event.source_event_id}: {retry}")
            retry["verified_exact_replay"] = True
            results.append(retry)
    return results


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base-url", default=os.getenv("SMART_ENERGY_BASE_URL", "http://127.0.0.1:8080"))
    parser.add_argument("--username", default=os.getenv("SMART_ENERGY_USERNAME", "admin"))
    parser.add_argument("--password", default=os.getenv("SMART_ENERGY_PASSWORD"))
    parser.add_argument("--source", action="append", choices=SOURCE_IDS, help="Repeat to select sources; default all")
    parser.add_argument("--fixture-dir", type=Path, default=FIXTURE_DIR)
    parser.add_argument("--max-events", type=int, default=0, help="Maximum events per source (0 = full finite sample)")
    parser.add_argument("--skip", type=int, default=0, help="Skip this many adapted events per source")
    parser.add_argument("--interval", type=float, default=0.02, help="Delay between posts within each concurrent source")
    parser.add_argument("--timeout", type=float, default=20)
    parser.add_argument("--verify-replay", action="store_true", help="Retry the first event per source and require DUPLICATE_IGNORED")
    parser.add_argument("--dry-run", action="store_true", help="Validate and summarize without network requests")
    parser.add_argument("--audit-json", type=Path, help="Write per-event durable API outcomes")
    args = parser.parse_args()
    if args.skip < 0 or args.max_events < 0 or args.interval < 0:
        parser.error("--skip, --max-events and --interval must be non-negative")

    verify_fixtures(args.fixture_dir)
    selected_sources = tuple(dict.fromkeys(args.source or SOURCE_IDS))
    password = args.password
    if not args.dry_run and password is None:
        password = getpass.getpass(f"Password for {args.username}: ")
    import base64
    auth = base64.b64encode(f"{args.username}:{password or ''}".encode()).decode()

    started = time.monotonic()
    results: list[dict] = []
    errors: list[str] = []
    with ThreadPoolExecutor(max_workers=len(selected_sources), thread_name_prefix="archive-replay") as pool:
        futures = {pool.submit(replay_source, source, args, auth): source for source in selected_sources}
        for future in as_completed(futures):
            source = futures[future]
            try:
                source_results = future.result()
                results.extend(source_results)
                print(f"{source}: {len(source_results)} outcomes", flush=True)
            except Exception as error:  # preserve other source outcomes in the audit
                errors.append(f"{source}: {error}")
                print(f"ERROR {source}: {error}", file=sys.stderr, flush=True)
    results.sort(key=lambda item: (item["source_id"], item["reading_timestamp_utc"] if "reading_timestamp_utc" in item else "", item["source_event_id"]))
    summary = {
        "mode": "DRY_RUN" if args.dry_run else "EXECUTED_HISTORICAL_ARCHIVE_REPLAY",
        "live_physical_devices_connected": False,
        "sources": list(selected_sources),
        "elapsed_seconds": round(time.monotonic() - started, 3),
        "outcomes": len(results),
        "accepted": sum(r.get("processing_status") == "ACCEPTED" for r in results),
        "duplicates_ignored": sum(r.get("processing_status") == "DUPLICATE_IGNORED" for r in results),
        "rejected": sum(r.get("processing_status") == "REJECTED" for r in results),
        "errors": errors,
    }
    if args.audit_json:
        args.audit_json.parent.mkdir(parents=True, exist_ok=True)
        args.audit_json.write_text(json.dumps({"summary": summary, "results": results}, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))
    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
