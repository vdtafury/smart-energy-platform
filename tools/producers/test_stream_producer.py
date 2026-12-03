#!/usr/bin/env python3
import json
import unittest

from stream_producer import build_payload


class ProducerPayloadTest(unittest.TestCase):
    def test_cairo_json_and_exact_natural_key_retry(self):
        source, content_type, body, _ = build_payload(31, 1_700_000_000)
        original = json.loads(body)
        self.assertEqual(source, "cairo-https")
        self.assertEqual(content_type, "application/json")
        self.assertIn("energy_kwh", original)
        duplicate_source, _, duplicate_body, _ = build_payload(32, 1_700_000_000)
        duplicate = json.loads(duplicate_body)
        self.assertEqual(duplicate_source, "cairo-https")
        self.assertEqual(duplicate["meter_id"], original["meter_id"])
        self.assertEqual(duplicate["timestamp"], original["timestamp"])
        self.assertEqual(duplicate["energy_kwh"], original["energy_kwh"])

    def test_compact_json_and_csv_are_heterogeneous(self):
        alex_source, _, alex_body, _ = build_payload(5, 1_700_000_000)
        self.assertEqual(alex_source, "alex-edge")
        alex = json.loads(alex_body)
        self.assertIn("kwh", alex)
        self.assertNotIn("energy_kwh", alex)
        giza_source, giza_type, giza_body, _ = build_payload(8, 1_700_000_000, "giza-scada")
        self.assertEqual(giza_source, "giza-scada")
        self.assertEqual(giza_type, "text/csv")
        self.assertIn("consumption", giza_body.decode().splitlines()[0])

    def test_rejected_and_alert_spike_measurements(self):
        _, _, rejected_body, _ = build_payload(6, 1_700_000_000)
        rejected = json.loads(rejected_body)
        self.assertLess(rejected.get("energy_kwh", rejected.get("kwh")), 0)
        _, _, spike_body, _ = build_payload(7, 1_700_000_000)
        spike = json.loads(spike_body)
        self.assertGreater(spike.get("energy_kwh", spike.get("kwh")), 18)


if __name__ == "__main__":
    unittest.main()
