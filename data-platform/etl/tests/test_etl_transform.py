"""
Curriculum-Aligned Python ETL Unit, EP, BVA & Reconciliation Test Suite (unittest + pytest compatible).
Demonstrates Prof. Dr. Farouk Ibrahim's System Testing (EP, BVA, Decision) + DW Data Quality & Reconciliation.
"""

from __future__ import annotations

import sys
import unittest
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "data-platform" / "datasets"))
sys.path.insert(0, str(ROOT / "data-platform" / "etl"))

from generate_dataset import generate_rows  # noqa: E402
from transform import transform_and_validate_batch  # noqa: E402


def _row(**overrides):
    base = {
        "source_reading_id": "1",
        "site_id": "1",
        "equipment_id": "1",
        "meter_id": "101",
        "reading_timestamp_utc": "2026-12-01T14:00:00Z",
        "voltage_v": "400.0000",
        "current_a": "50.0000",
        "power_w": "20000.0000",
        "energy_kwh": "5.0000",
    }
    base.update(overrides)
    return base


class EtlTransformAndQualityTests(unittest.TestCase):

    def test_bva_energy_kwh_around_zero(self):
        """BVA (min-1 = -0.0001, min = 0.0000, min+1 = 0.0001)."""
        rows = [
            _row(source_reading_id="1", reading_timestamp_utc="2026-12-01T10:00:00Z", energy_kwh="-0.0001"),
            _row(source_reading_id="2", reading_timestamp_utc="2026-12-01T10:15:00Z", energy_kwh="0.0000"),
            _row(source_reading_id="3", reading_timestamp_utc="2026-12-01T10:30:00Z", energy_kwh="0.0001"),
        ]
        clean, quarantine, rec = transform_and_validate_batch(rows, batch_id="TEST-BVA")
        self.assertEqual(len(clean), 2)
        self.assertEqual(len(quarantine), 1)
        self.assertEqual(quarantine[0].rejection_reason_code, "NEGATIVE_KWH")
        self.assertEqual(rec.count_diff, 0)
        self.assertEqual(rec.status, "REVIEW_NEEDED")

    def test_tariff_peak_vs_off_peak_cost_calculation(self):
        """Peak (12:00-21:59 UTC @ 3.25 EGP/kWh) vs Off-Peak (22:00-11:59 UTC @ 1.85 EGP/kWh)."""
        rows = [
            _row(source_reading_id="10", reading_timestamp_utc="2026-12-01T11:45:00Z", energy_kwh="10.0000"),
            _row(source_reading_id="11", reading_timestamp_utc="2026-12-01T12:00:00Z", energy_kwh="10.0000"),
            _row(source_reading_id="12", reading_timestamp_utc="2026-12-01T21:45:00Z", energy_kwh="10.0000"),
            _row(source_reading_id="13", reading_timestamp_utc="2026-12-01T22:00:00Z", energy_kwh="10.0000"),
        ]
        clean, quarantine, rec = transform_and_validate_batch(rows, batch_id="TEST-TARIFF")
        self.assertEqual(len(quarantine), 0)
        self.assertEqual(rec.status, "MATCHED")
        self.assertEqual([r.tariff_type for r in clean], ["OFF_PEAK", "PEAK", "PEAK", "OFF_PEAK"])
        self.assertEqual([r.cost_amount_egp for r in clean], [
            Decimal("18.5000"), Decimal("32.5000"), Decimal("32.5000"), Decimal("18.5000")
        ])

    def test_duplicate_and_unknown_meter_and_bad_timestamp_are_quarantined_zero_silent_drops(self):
        rows = [
            _row(source_reading_id="1"),
            _row(source_reading_id="2"),  # Duplicate natural key
            _row(source_reading_id="3", meter_id="999", reading_timestamp_utc="2026-12-01T14:15:00Z"),
            _row(source_reading_id="4", reading_timestamp_utc="NOT-A-DATE"),
        ]
        clean, quarantine, rec = transform_and_validate_batch(rows, batch_id="TEST-Q")
        self.assertEqual(len(clean), 1)
        self.assertEqual(len(quarantine), 3)
        codes = {q.rejection_reason_code for q in quarantine}
        self.assertEqual(codes, {"DUPLICATE_READING", "UNKNOWN_ENTITY", "INVALID_TIMESTAMP"})
        self.assertEqual(rec.count_diff, 0)
        self.assertEqual(rec.status, "REVIEW_NEEDED")

    def test_full_10k_synthetic_dataset_end_to_end_reconciliation(self):
        """End-to-end 10,605-row synthetic dataset: exact mathematical balance (CountDiff == 0, KwhDiff == 0)."""
        rows = generate_rows(seed=42, days=11)
        self.assertEqual(len(rows), 10605)
        clean, quarantine, rec = transform_and_validate_batch(rows, batch_id="TEST-10K")
        self.assertEqual(len(clean), 10560)
        self.assertEqual(len(quarantine), 45)
        self.assertEqual(rec.count_diff, 0)
        self.assertEqual(rec.kwh_diff, Decimal("0.0000"))
        self.assertEqual(rec.status, "REVIEW_NEEDED")

    def test_idempotent_rerun_prevents_double_loading(self):
        """Rerunning same batch with existing keys quarantines all duplicates cleanly without double-counting."""
        rows = [_row(source_reading_id="1")]
        clean1, _, _ = transform_and_validate_batch(rows, batch_id="RUN-1")
        existing = {(r.meter_id, r.reading_timestamp_utc.strftime("%Y-%m-%dT%H:%M:%SZ")) for r in clean1}
        clean2, q2, rec2 = transform_and_validate_batch(rows, batch_id="RUN-2", existing_keys=existing)
        self.assertEqual(len(clean2), 0)
        self.assertEqual(len(q2), 1)
        self.assertEqual(q2[0].rejection_reason_code, "DUPLICATE_READING")
        self.assertEqual(rec2.count_diff, 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
