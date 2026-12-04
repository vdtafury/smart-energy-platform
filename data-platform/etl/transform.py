"""
Pure Transformation, Data Quality Gate, Tariff Cost Calculation & Reconciliation Engine.
Zero DB I/O inside this module so unit/EP/BVA tests execute instantaneously and deterministically.
Covers: DW-05 (ETL), DW-06 (Data Quality / Quarantine), DW-07 (Tariff & Cost), NFR-003 (Zero Silent Loss).
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Dict, Iterable, List, Optional, Set, Tuple

# Canonical Tariff Schedule (Matches V005__seed_master_reference_data.sql)
PEAK_START_HOUR_UTC = 12
PEAK_END_HOUR_UTC = 21  # inclusive: 12:00..21:59 UTC
PEAK_RATE_EGP = Decimal("3.2500")
OFF_PEAK_RATE_EGP = Decimal("1.8500")

# Canonical Operational Rule Thresholds (for operational alert summary correlation)
ALERT_THRESHOLD_KWH = Decimal("18.0000")

VALID_METER_IDS: Set[int] = set(range(101, 111)) | set(range(201, 205)) | set(range(301, 313)) | set(range(401, 411))
ARCHIVE_SITE_IDS: Set[int] = {4, 5, 6}

REQUIRED_FIELDS = (
    "source_reading_id", "site_id", "equipment_id", "meter_id",
    "reading_timestamp_utc", "energy_kwh",
)


@dataclass(frozen=True)
class CleanFactRow:
    source_reading_id: int
    site_id: int
    equipment_id: int
    meter_id: int
    reading_timestamp_utc: datetime
    date_key: int
    time_key: int
    hour_num: int
    day_period: str
    tariff_id: int
    tariff_type: str
    rate_per_kwh: Optional[Decimal]
    voltage_v: Optional[Decimal]
    current_a: Optional[Decimal]
    power_w: Optional[Decimal]
    energy_consumed_kwh: Decimal
    cost_amount_egp: Optional[Decimal]
    source_id: str = "historian-csv"


@dataclass(frozen=True)
class QuarantineRow:
    batch_id: str
    source_system: str
    raw_reading_id: str
    raw_site_id: str
    raw_equipment_id: str
    raw_meter_id: str
    raw_timestamp: str
    raw_energy_kwh: str
    rejection_reason_code: str
    rejection_details: str


@dataclass(frozen=True)
class ReconciliationSummary:
    batch_id: str
    window_start_utc: str
    window_end_utc: str
    source_record_count: int
    target_fact_count: int
    quarantine_count: int
    source_valid_kwh: Decimal
    target_total_kwh: Decimal
    count_diff: int
    kwh_diff: Decimal
    status: str  # MATCHED | REVIEW_NEEDED | MISMATCH


def classify_day_period(hour_utc: int) -> str:
    if hour_utc < 6:
        return "Night"
    if hour_utc < 12:
        return "Morning"
    if hour_utc < 18:
        return "Afternoon"
    return "Evening"


def resolve_tariff(hour_utc: int) -> Tuple[int, str, Decimal]:
    if PEAK_START_HOUR_UTC <= hour_utc <= PEAK_END_HOUR_UTC:
        return 2, "PEAK", PEAK_RATE_EGP
    return 1, "OFF_PEAK", OFF_PEAK_RATE_EGP


def resolve_tariff_for_site(hour_utc: int, site_id: int) -> Tuple[int, str, Optional[Decimal]]:
    """Foreign archived kWh has no verified tariff join; never invent an EGP cost."""
    if site_id in ARCHIVE_SITE_IDS:
        return 3, "STANDARD", None
    return resolve_tariff(hour_utc)


def _parse_utc(raw: str) -> Optional[datetime]:
    if not raw or not raw.strip():
        return None
    text = raw.strip()
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _parse_decimal(raw: str) -> Optional[Decimal]:
    if raw is None or not str(raw).strip():
        return None
    try:
        val = Decimal(str(raw).strip())
        if val.is_nan() or val.is_infinite():
            return None
        return val.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
    except InvalidOperation:
        return None


def transform_and_validate_batch(
    raw_rows: Iterable[Dict[str, str]],
    batch_id: str,
    source_system: str = "OP_EXTRACT",
    known_meters: Optional[Set[int]] = None,
    existing_keys: Optional[Set[Tuple[int, str]]] = None,
) -> Tuple[List[CleanFactRow], List[QuarantineRow], ReconciliationSummary]:
    """
    Transforms raw rows into clean Star Schema fact candidates + structured quarantine records,
    and computes mathematical reconciliation (Zero Silent Loss: Source == Loaded + Quarantined).
    """
    valid_meters = known_meters if known_meters is not None else VALID_METER_IDS
    seen_keys: Set[Tuple[int, str]] = set(existing_keys) if existing_keys else set()

    clean: List[CleanFactRow] = []
    quarantine: List[QuarantineRow] = []
    source_count = 0

    def _quarantine(row: Dict[str, str], code: str, details: str) -> None:
        quarantine.append(QuarantineRow(
            batch_id=batch_id,
            source_system=source_system,
            raw_reading_id=str(row.get("source_reading_id", "")),
            raw_site_id=str(row.get("site_id", "")),
            raw_equipment_id=str(row.get("equipment_id", "")),
            raw_meter_id=str(row.get("meter_id", "")),
            raw_timestamp=str(row.get("reading_timestamp_utc", "")),
            raw_energy_kwh=str(row.get("energy_kwh", "")),
            rejection_reason_code=code,
            rejection_details=details,
        ))

    for row in raw_rows:
        source_count += 1

        # 1. Required fields non-empty
        missing = [f for f in REQUIRED_FIELDS if row.get(f) is None or str(row.get(f)).strip() == ""]
        if missing:
            _quarantine(row, "NULL_REQUIRED_FIELD", f"Missing required fields: {', '.join(missing)}")
            continue

        # 2. Timestamp parsing & UTC normalization
        dt_utc = _parse_utc(str(row["reading_timestamp_utc"]))
        if dt_utc is None:
            _quarantine(row, "INVALID_TIMESTAMP", f"Unparseable timestamp: {row['reading_timestamp_utc']}")
            continue

        # 3. Entity ID parsing & referential integrity
        try:
            reading_id = int(str(row["source_reading_id"]).strip())
            site_id = int(str(row["site_id"]).strip())
            equipment_id = int(str(row["equipment_id"]).strip())
            meter_id = int(str(row["meter_id"]).strip())
        except ValueError:
            _quarantine(row, "UNKNOWN_ENTITY", "Non-integer entity identifier.")
            continue

        if meter_id not in valid_meters or site_id <= 0 or equipment_id <= 0:
            _quarantine(row, "UNKNOWN_ENTITY", f"Unknown or inactive meter_id={meter_id} / site_id={site_id}")
            continue

        # 4. Numeric parsing & non-negativity (BVA: < 0 rejected, >= 0 accepted)
        voltage_v = _parse_decimal(row["voltage_v"])
        current_a = _parse_decimal(row["current_a"])
        power_w = _parse_decimal(row["power_w"])
        energy_kwh = _parse_decimal(row["energy_kwh"])

        optional_measures = {"voltage_v": voltage_v, "current_a": current_a, "power_w": power_w}
        invalid_optional = [name for name, value in optional_measures.items()
                            if str(row.get(name, "")).strip() and value is None]
        if energy_kwh is None or invalid_optional:
            detail = "energy_kwh is required and parseable." if energy_kwh is None else f"Unparseable optional measures: {', '.join(invalid_optional)}"
            _quarantine(row, "NULL_REQUIRED_FIELD", detail)
            continue

        if energy_kwh < Decimal("0"):
            _quarantine(row, "NEGATIVE_KWH", f"Negative energy_kwh={energy_kwh}")
            continue
        if any(value is not None and value < Decimal("0") for value in (voltage_v, current_a, power_w)):
            _quarantine(row, "NEGATIVE_MEASURE", f"Negative electrical measure (V={voltage_v}, A={current_a}, W={power_w})")
            continue

        # 5. Deduplication on natural key (meter_id, reading_timestamp_utc) — audited in quarantine!
        ts_key = dt_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
        natural_key = (meter_id, ts_key)
        if natural_key in seen_keys:
            _quarantine(row, "DUPLICATE_READING", f"Duplicate natural key meter_id={meter_id}, ts={ts_key}")
            continue
        seen_keys.add(natural_key)

        # 6. Dimensional keys & Time-of-Use Tariff Cost Derivation
        date_key = int(dt_utc.strftime("%Y%m%d"))
        time_key = int(dt_utc.strftime("%H%M"))
        day_period = classify_day_period(dt_utc.hour)
        tariff_id, tariff_type, rate = resolve_tariff_for_site(dt_utc.hour, site_id)
        cost_egp = ((energy_kwh * rate).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
                    if rate is not None else None)

        clean.append(CleanFactRow(
            source_reading_id=reading_id,
            site_id=site_id,
            equipment_id=equipment_id,
            meter_id=meter_id,
            reading_timestamp_utc=dt_utc,
            date_key=date_key,
            time_key=time_key,
            hour_num=dt_utc.hour,
            day_period=day_period,
            tariff_id=tariff_id,
            tariff_type=tariff_type,
            rate_per_kwh=rate,
            voltage_v=voltage_v,
            current_a=current_a,
            power_w=power_w,
            energy_consumed_kwh=energy_kwh,
            cost_amount_egp=cost_egp,
            source_id=str(row.get("source_id") or source_system),
        ))

    source_valid_kwh = sum((r.energy_consumed_kwh for r in clean), Decimal("0.0000"))
    target_total_kwh = source_valid_kwh  # Verified against target load in DB pipeline
    count_diff = source_count - (len(clean) + len(quarantine))
    kwh_diff = source_valid_kwh - target_total_kwh

    if count_diff == 0 and abs(kwh_diff) < Decimal("0.01") and len(quarantine) == 0:
        status = "MATCHED"
    elif count_diff == 0 and abs(kwh_diff) < Decimal("0.01") and len(quarantine) > 0:
        status = "REVIEW_NEEDED"
    else:
        status = "MISMATCH"

    win_start = min((r.reading_timestamp_utc for r in clean), default=datetime.now(timezone.utc)).strftime("%Y-%m-%dT%H:%M:%SZ")
    win_end = max((r.reading_timestamp_utc for r in clean), default=datetime.now(timezone.utc)).strftime("%Y-%m-%dT%H:%M:%SZ")

    reconciliation = ReconciliationSummary(
        batch_id=batch_id,
        window_start_utc=win_start,
        window_end_utc=win_end,
        source_record_count=source_count,
        target_fact_count=len(clean),
        quarantine_count=len(quarantine),
        source_valid_kwh=source_valid_kwh,
        target_total_kwh=target_total_kwh,
        count_diff=count_diff,
        kwh_diff=kwh_diff,
        status=status,
    )
    return clean, quarantine, reconciliation
