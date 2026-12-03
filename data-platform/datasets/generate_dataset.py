"""
Deterministic Synthetic Smart Energy Dataset Generator (SYNTHETIC PROVENANCE).
Generates 10,000+ realistic 15-minute readings across 3 Sites, 10 Equipment units,
and 10 Smart Meters, plus deliberate quality anomalies (duplicates, negative kWh,
invalid timestamps, unknown meters) to test both ASE Idempotency and DW Quarantine.
"""

from __future__ import annotations

import argparse
import csv
import math
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Tuple

SITES = {
    1: {"site_code": "SITE-CAI-01", "site_name": "Cairo Industrial Plant", "city": "Cairo", "region": "Greater Cairo"},
    2: {"site_code": "SITE-ALX-02", "site_name": "Alexandria Logistics Hub", "city": "Alexandria", "region": "Delta & Coast"},
    3: {"site_code": "SITE-GIZ-03", "site_name": "Giza Smart Office Campus", "city": "Giza", "region": "Greater Cairo"},
}

# (meter_id, equipment_id, site_id, equipment_code, equipment_name, equipment_type, rated_kw, base_load_factor, profile)
METERS: List[Tuple[int, int, int, str, str, str, float, float, str]] = [
    (101, 1, 1, "EQ-CAI-HVAC-01", "Central Chiller Unit A", "HVAC", 85.0, 0.58, "day_peak"),
    (102, 2, 1, "EQ-CAI-CNC-02", "CNC Milling Line 1", "Machinery", 110.0, 0.62, "industrial"),
    (103, 3, 1, "EQ-CAI-COMP-03", "Air Compressor Bank", "Machinery", 65.0, 0.52, "industrial"),
    (104, 4, 1, "EQ-CAI-LGT-04", "Factory Floor LED Bay", "Lighting", 28.0, 0.48, "night_shift"),
    (105, 5, 2, "EQ-ALX-COLD-05", "Cold Storage Freezer A", "Refrigeration", 95.0, 0.72, "flat_high"),
    (106, 6, 2, "EQ-ALX-CONV-06", "Automated Sorting Conveyor", "Machinery", 52.0, 0.50, "industrial"),
    (107, 7, 2, "EQ-ALX-EV-07", "Electric Forklift Chargers", "EV_Charging", 44.0, 0.45, "evening_peak"),
    (108, 8, 3, "EQ-GIZ-HVAC-08", "Campus VRF Climate System", "HVAC", 60.0, 0.46, "office"),
    (109, 9, 3, "EQ-GIZ-SRV-09", "Data Center Server Rack A", "IT_Load", 48.0, 0.80, "flat_high"),
    (110, 10, 3, "EQ-GIZ-LGT-10", "Smart Office Lighting Grid", "Lighting", 22.0, 0.35, "office"),
]


def _profile_multiplier(profile: str, hour: int, is_weekend: bool) -> float:
    if profile == "flat_high":
        return 0.94 + 0.08 * math.sin((hour - 6) * math.pi / 12.0)
    if profile == "day_peak":
        base = 0.45 + 0.55 * max(0.0, math.sin((hour - 6) * math.pi / 14.0))
        return base * (0.78 if is_weekend else 1.0)
    if profile == "industrial":
        shift = 1.05 if 7 <= hour <= 20 else 0.38
        return shift * (0.65 if is_weekend else 1.0)
    if profile == "office":
        work = 1.00 if 8 <= hour <= 17 else 0.18
        return work * (0.30 if is_weekend else 1.0)
    if profile == "evening_peak":
        return 1.10 if 15 <= hour <= 22 else 0.30
    if profile == "night_shift":
        return 0.95 if (hour >= 18 or hour <= 6) else 0.35
    return 0.6


def generate_rows(seed: int = 42, days: int = 11) -> List[Dict[str, str]]:
    """
    Generates 10 meters * 96 intervals/day * 11 days = 10,560 clean readings
    plus 45 intentional anomalies (20 duplicates, 12 negative kWh, 8 unknown meters, 5 bad timestamps)
    = 10,605 total source rows.
    """
    rng = random.Random(seed)
    start_dt = datetime(2026, 11, 20, 0, 0, tzinfo=timezone.utc)
    total_intervals = days * 96  # 15-minute intervals per day

    rows: List[Dict[str, str]] = []
    source_id = 1

    for step in range(total_intervals):
        ts = start_dt + timedelta(minutes=15 * step)
        ts_iso = ts.strftime("%Y-%m-%dT%H:%M:%SZ")
        is_weekend = ts.weekday() in (4, 5)  # Friday/Saturday Egypt weekend

        for meter_id, equip_id, site_id, _, _, _, rated_kw, base_factor, profile in METERS:
            mult = _profile_multiplier(profile, ts.hour, is_weekend)
            noise = rng.uniform(0.90, 1.10)
            power_kw = min(rated_kw * 1.15, max(0.8, rated_kw * base_factor * mult * noise))
            # Occasional realistic peak spikes on industrial HVAC/CNC for alert demonstration
            if meter_id in (101, 102, 105) and ts.hour in (13, 14, 15) and rng.random() < 0.04:
                power_kw = min(rated_kw * 1.18, max(power_kw, 76.0 + rng.uniform(0.0, 14.0)))

            power_w = round(power_kw * 1000.0, 4)
            energy_kwh = round(power_kw * 0.25, 4)  # 15 minutes = 0.25 hours
            voltage_v = round(rng.uniform(380.0, 415.0) if rated_kw >= 40 else rng.uniform(218.0, 234.0), 4)
            current_a = round(power_w / voltage_v, 4)

            rows.append({
                "source_reading_id": str(source_id),
                "site_id": str(site_id),
                "equipment_id": str(equip_id),
                "meter_id": str(meter_id),
                "reading_timestamp_utc": ts_iso,
                "voltage_v": f"{voltage_v:.4f}",
                "current_a": f"{current_a:.4f}",
                "power_w": f"{power_w:.4f}",
                "energy_kwh": f"{energy_kwh:.4f}",
            })
            source_id += 1

    # Inject 20 deliberate duplicate readings (tests FR-003 Idempotency & DW DUPLICATE_READING quarantine)
    for idx in range(0, 200, 10):
        dup = dict(rows[idx])
        dup["source_reading_id"] = str(source_id)
        rows.append(dup)
        source_id += 1

    # Inject 12 deliberate negative energy/measure rows (tests BVA < 0 & DW NEGATIVE_KWH quarantine)
    for i in range(12):
        bad_ts = (start_dt + timedelta(hours=6 + i * 12)).strftime("%Y-%m-%dT%H:%M:%SZ")
        rows.append({
            "source_reading_id": str(source_id),
            "site_id": str((i % 3) + 1),
            "equipment_id": str((i % 10) + 1),
            "meter_id": str(101 + (i % 10)),
            "reading_timestamp_utc": bad_ts,
            "voltage_v": "224.0000",
            "current_a": "4.5000",
            "power_w": "1008.0000",
            "energy_kwh": f"{-0.5000 - i * 0.25:.4f}",
        })
        source_id += 1

    # Inject 8 unknown meter rows (tests Referential Integrity & DW UNKNOWN_ENTITY quarantine)
    for i in range(8):
        unk_ts = (start_dt + timedelta(hours=3 + i * 9)).strftime("%Y-%m-%dT%H:%M:%SZ")
        rows.append({
            "source_reading_id": str(source_id),
            "site_id": "99",
            "equipment_id": "999",
            "meter_id": str(990 + i),
            "reading_timestamp_utc": unk_ts,
            "voltage_v": "220.0000",
            "current_a": "3.2000",
            "power_w": "704.0000",
            "energy_kwh": "0.1760",
        })
        source_id += 1

    # Inject 5 malformed timestamp rows (tests DW INVALID_TIMESTAMP quarantine)
    for i in range(5):
        rows.append({
            "source_reading_id": str(source_id),
            "site_id": "1",
            "equipment_id": "1",
            "meter_id": "101",
            "reading_timestamp_utc": f"2026-13-4{i} INVALID_TS",
            "voltage_v": "398.0000",
            "current_a": "18.5000",
            "power_w": "7363.0000",
            "energy_kwh": "1.8408",
        })
        source_id += 1

    return rows


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate deterministic synthetic Smart Energy dataset.")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--days", type=int, default=11)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parent / "generated" / "synthetic_energy_readings_10k.csv",
    )
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    rows = generate_rows(seed=args.seed, days=args.days)

    fieldnames = [
        "source_reading_id", "site_id", "equipment_id", "meter_id",
        "reading_timestamp_utc", "voltage_v", "current_a", "power_w", "energy_kwh",
    ]
    with args.output.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Generated {len(rows)} synthetic rows (seed={args.seed}, days={args.days}) -> {args.output}")


if __name__ == "__main__":
    main()
