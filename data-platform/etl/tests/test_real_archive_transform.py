#!/usr/bin/env python3
import sys
import unittest
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "data-platform" / "etl"))

from transform import transform_and_validate_batch  # noqa: E402


def archive_row(**overrides):
    row = {
        "source_reading_id": "900001",
        "site_id": "5",
        "equipment_id": "15",
        "meter_id": "301",
        "reading_timestamp_utc": "2012-12-10T00:30:00Z",
        "voltage_v": "",
        "current_a": "",
        "power_w": "",
        "energy_kwh": "0.204",
        "source_id": "london-lcl-csv",
    }
    row.update(overrides)
    return row


class RealArchiveTransformTest(unittest.TestCase):
    def test_energy_only_archive_row_is_clean_not_quarantined(self):
        clean, quarantine, reconciliation = transform_and_validate_batch(
            [archive_row()], "REAL-ARCHIVE-TEST", known_meters={301})
        self.assertEqual(quarantine, [])
        self.assertEqual(reconciliation.status, "MATCHED")
        self.assertEqual(len(clean), 1)
        fact = clean[0]
        self.assertIsNone(fact.voltage_v)
        self.assertIsNone(fact.current_a)
        self.assertIsNone(fact.power_w)
        self.assertEqual(fact.energy_consumed_kwh, Decimal("0.2040"))
        self.assertEqual(fact.source_id, "london-lcl-csv")
        self.assertEqual(fact.tariff_id, 3)
        self.assertIsNone(fact.rate_per_kwh)
        self.assertIsNone(fact.cost_amount_egp)

    def test_present_but_malformed_optional_channel_is_quarantined(self):
        clean, quarantine, _ = transform_and_validate_batch(
            [archive_row(voltage_v="not-a-number")], "REAL-ARCHIVE-TEST-BAD", known_meters={301})
        self.assertEqual(clean, [])
        self.assertEqual(len(quarantine), 1)
        self.assertEqual(quarantine[0].rejection_reason_code, "NULL_REQUIRED_FIELD")
        self.assertIn("voltage_v", quarantine[0].rejection_details)

    def test_foreign_archive_never_gets_egyptian_tariff_cost(self):
        for site_id, meter_id in [(4, 201), (5, 301), (6, 401)]:
            clean, quarantine, _ = transform_and_validate_batch(
                [archive_row(site_id=str(site_id), meter_id=str(meter_id))],
                f"REAL-{site_id}", known_meters={meter_id})
            self.assertEqual(quarantine, [])
            self.assertIsNone(clean[0].cost_amount_egp)

    def test_egyptian_synthetic_row_keeps_existing_tariff(self):
        row = archive_row(site_id="1", equipment_id="1", meter_id="101",
                          voltage_v="400", current_a="10", power_w="4000")
        clean, quarantine, _ = transform_and_validate_batch(
            [row], "SYNTHETIC-CONTROL", known_meters={101})
        self.assertEqual(quarantine, [])
        self.assertEqual(clean[0].tariff_id, 1)
        self.assertEqual(clean[0].cost_amount_egp, Decimal("0.3774"))


if __name__ == "__main__":
    unittest.main()
