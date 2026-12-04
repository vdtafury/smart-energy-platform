#!/usr/bin/env python3
import csv
import io
import json
import unittest
from collections import Counter
from decimal import Decimal

import real_data_producer as producer


class RealArchiveAdapterTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        producer.verify_fixtures()
        cls.events = {source: producer.load_events(source) for source in producer.SOURCE_IDS}

    def test_full_finite_sample_has_exact_scale_and_unique_natural_keys(self):
        self.assertEqual({source: len(events) for source, events in self.events.items()}, {
            "uci-sceaux-json": 2400,
            "london-lcl-csv": 576,
            "ausgrid-nsw-json": 480,
        })
        for events in self.events.values():
            keys = [(event.source_id, event.meter_id, event.reading_timestamp_utc) for event in events]
            self.assertEqual(len(keys), len(set(keys)))
            self.assertEqual(len({event.source_event_id for event in events}), len(events))

    def test_uci_preserves_measured_channels_and_marks_only_energy_as_derived(self):
        event = self.events["uci-sceaux-json"][0]
        payload = json.loads(event.body)
        self.assertEqual(event.reading_timestamp_utc, "2006-12-16T16:24:00Z")  # Europe/Paris → UTC
        self.assertEqual(payload["event_id"], "UCI-20061216T162400Z-MAIN")
        self.assertEqual(Decimal(payload["voltage"]), Decimal("234.840"))
        self.assertEqual(Decimal(payload["current"]), Decimal("18.400"))
        self.assertEqual(Decimal(payload["power_w"]), Decimal("4216.000"))
        self.assertEqual(Decimal(payload["energy_kwh"]), Decimal("4.216") / Decimal(60))

    def test_uci_submeter_does_not_invent_voltage_or_current(self):
        event = next(event for event in self.events["uci-sceaux-json"] if event.meter_id == 204)
        payload = json.loads(event.body)
        self.assertEqual(Decimal(payload["energy_kwh"]), Decimal("0.017"))
        self.assertEqual(Decimal(payload["power_w"]), Decimal("1020"))  # 17 measured Wh over one minute
        self.assertNotIn("voltage", payload)
        self.assertNotIn("current", payload)

    def test_london_csv_is_energy_only_and_uses_source_meter_code(self):
        event = self.events["london-lcl-csv"][0]
        self.assertEqual(event.content_type, "text/csv")
        row = list(csv.DictReader(io.StringIO(event.body.decode())))[0]
        self.assertEqual(row, {
            "event_id": "LCL-MAC000002-2012-12-10T00:30:00Z",
            "meter_code": "LCL-MAC000002",
            "timestamp": "2012-12-10T00:30:00Z",
            "energy_kwh": "0.204",
        })
        self.assertEqual(len(row), 4)  # no synthetic W/V/A columns

    def test_ausgrid_compact_json_preserves_load_and_excludes_pv_from_consumption(self):
        event = self.events["ausgrid-nsw-json"][0]
        payload = json.loads(event.body)
        self.assertEqual(event.reading_timestamp_utc, "2010-06-30T14:00:00Z")  # Australia/Sydney → UTC
        self.assertEqual(payload["meter"], 401)
        self.assertEqual(Decimal(payload["w"]), Decimal("3841.0000"))
        self.assertEqual(Decimal(payload["kwh"]), Decimal("3.8410"))
        self.assertNotIn("pv_kw", payload)
        self.assertNotIn("v", payload)
        self.assertNotIn("a", payload)

    def test_real_zero_measurements_are_not_dropped_or_changed_to_missing(self):
        event = next(event for event in self.events["uci-sceaux-json"] if event.meter_id == 202)
        payload = json.loads(event.body)
        self.assertEqual(Decimal(payload["energy_kwh"]), Decimal(0))
        self.assertEqual(Decimal(payload["power_w"]), Decimal(0))

    def test_transport_formats_remain_heterogeneous(self):
        self.assertEqual(Counter(event.content_type for events in self.events.values() for event in events), {
            "application/json": 2880,
            "text/csv": 576,
        })

    def test_fixture_manifest_is_explicit_about_historical_replay(self):
        manifest = producer.verify_fixtures()
        self.assertFalse(manifest["live_physical_devices_connected"])
        self.assertEqual(manifest["expected_adapted_events"]["total"], 3456)
        self.assertEqual(len(manifest["sources"]), 3)
        for source in manifest["sources"]:
            self.assertTrue(source["official_url"].startswith("https://"))
            self.assertTrue(source["license"])
            self.assertTrue(source["geography"])


if __name__ == "__main__":
    unittest.main()
