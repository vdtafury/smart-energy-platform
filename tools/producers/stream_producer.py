#!/usr/bin/env python3
"""Synthetic measurements transported through the real multi-source ingestion API.

The payload values are deterministic demo data; HTTP Basic authentication,
normalization, PostgreSQL persistence, alert generation, and SSE are real.
No third-party Python packages are required.
"""

from __future__ import annotations

import argparse
import base64
import os
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class MeterProfile:
    meter_id: int
    meter_code: str
    source_id: str
    base_kwh: float


METERS = [
    MeterProfile(101, "MTR-101", "cairo-https", 8.2),
    MeterProfile(102, "MTR-102", "cairo-https", 12.4),
    MeterProfile(103, "MTR-103", "cairo-https", 6.1),
    MeterProfile(104, "MTR-104", "cairo-https", 2.2),
    MeterProfile(105, "MTR-105", "alex-edge", 13.6),
    MeterProfile(106, "MTR-106", "alex-edge", 7.4),
    MeterProfile(107, "MTR-107", "alex-edge", 4.6),
    MeterProfile(108, "MTR-108", "giza-scada", 6.8),
    MeterProfile(109, "MTR-109", "giza-scada", 9.2),
    MeterProfile(110, "MTR-110", "giza-scada", 2.4),
]


def iso_utc(epoch_seconds: float) -> str:
    return datetime.fromtimestamp(epoch_seconds, timezone.utc).isoformat().replace("+00:00", "Z")


def build_payload(tick: int, epoch_seconds: float, allowed_source: str = "all") -> tuple[str, str, bytes, str]:
    """Return source ID, content type, body, and a log-safe event identity."""
    if tick < 1:
        raise ValueError("tick must be positive")
    duplicate = tick % 8 == 0 and tick % 6 != 0
    rejected = tick % 6 == 0
    effective_tick = tick - 1 if duplicate else tick
    eligible = [meter for meter in METERS if allowed_source in ("all", meter.source_id)]
    if not eligible:
        raise ValueError(f"No meters registered for source {allowed_source}")
    meter = eligible[(effective_tick - 1) % len(eligible)]
    energy = round(meter.base_kwh + ((effective_tick * 37) % 9) * 0.23, 4)
    if effective_tick % 7 == 0:
        energy = round(18.65 + (effective_tick % 4) * 0.4, 4)
    if rejected:
        energy = -0.5
    power = round(abs(energy) * 4000, 4)
    voltage = 400 if meter.base_kwh >= 4 else 230
    current = round(power / voltage, 4)
    timestamp = iso_utc(epoch_seconds + effective_tick * 15 * 60)
    event_id = f"{meter.source_id.upper()}-{effective_tick:06d}"

    if meter.source_id == "cairo-https":
        import json
        body = json.dumps({
            "event_id": event_id, "meter_id": meter.meter_id, "timestamp": timestamp,
            "energy_kwh": energy, "power_w": power, "voltage": voltage, "current": current,
        }, separators=(",", ":")).encode()
        return meter.source_id, "application/json", body, event_id
    if meter.source_id == "alex-edge":
        import json
        body = json.dumps({
            "id": event_id, "meter": meter.meter_id, "ts": timestamp,
            "kwh": energy, "w": power, "v": voltage, "a": current,
        }, separators=(",", ":")).encode()
        return meter.source_id, "application/json", body, event_id

    csv = (
        "event_id,meter_code,recorded_at,consumption,power,voltage,current\n"
        f"{event_id},{meter.meter_code},{timestamp},{energy},{power},{voltage},{current}\n"
    )
    return meter.source_id, "text/csv", csv.encode(), event_id


def send(api_url: str, authorization: str, source_id: str, content_type: str, body: bytes) -> tuple[int, dict]:
    request = urllib.request.Request(
        f"{api_url}/api/v1/sources/{source_id}/events",
        data=body,
        method="POST",
        headers={"Authorization": authorization, "Content-Type": content_type, "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            import json
            return response.status, json.loads(response.read())
    except urllib.error.HTTPError as error:
        import json
        content = error.read()
        return error.code, json.loads(content) if content else {}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", choices=["all", "cairo-https", "alex-edge", "giza-scada"], default="all")
    parser.add_argument("--interval", type=float, default=2.6, help="Seconds between real API submissions")
    parser.add_argument("--count", type=int, default=0, help="Stop after N submissions; 0 runs continuously")
    parser.add_argument("--start-tick", type=int, default=1)
    args = parser.parse_args()
    if args.interval <= 0 or args.count < 0:
        parser.error("interval must be positive and count cannot be negative")

    api_url = os.environ.get("SMART_ENERGY_API_URL", "http://127.0.0.1:8080").rstrip("/")
    username = os.environ.get("SMART_ENERGY_USERNAME", "admin")
    password = os.environ["SMART_ENERGY_PASSWORD"]
    authorization = "Basic " + base64.b64encode(f"{username}:{password}".encode()).decode()
    epoch = time.time()
    tick = args.start_tick
    submitted = 0
    print("SYNTHETIC MEASUREMENTS · REAL SPRING BOOT INGESTION (credentials hidden)")
    while args.count == 0 or submitted < args.count:
        source_id, content_type, body, event_id = build_payload(tick, epoch, args.source)
        status, response = send(api_url, authorization, source_id, content_type, body)
        outcome = response.get("status", "ERROR")
        expected = (status == 201 and outcome == "ACCEPTED") or (
            status == 200 and outcome == "DUPLICATE_IGNORED") or (status == 400 and outcome == "REJECTED")
        print(f"tick={tick} source={source_id} event={event_id} http={status} outcome={outcome}")
        if not expected:
            raise RuntimeError(f"Unexpected ingestion response: HTTP {status}, outcome={outcome}")
        tick += 1
        submitted += 1
        if args.count == 0 or submitted < args.count:
            time.sleep(args.interval)


if __name__ == "__main__":
    main()
