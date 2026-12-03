-- ============================================================================
-- V005__seed_master_reference_data.sql
-- Deterministic Synthetic Master Data (3 Sites, 10 Equipment, 10 Meters, 2 Tariffs)
-- Explicit Provenance: SYNTHETIC REFERENCE DATA FOR ACADEMIC DEMONSTRATION
-- Note: Demo users are provisioned securely at app startup using BCrypt + env vars
--       (zero hardcoded plaintext passwords in SQL migrations per SECURITY_STANDARDS.md).
-- ============================================================================

INSERT INTO op.sites (site_id, site_code, site_name, address, city, region) VALUES
    (1, 'SITE-CAI-01', 'Cairo Industrial Plant',     '10th of Ramadan Industrial Zone', 'Cairo',      'Greater Cairo'),
    (2, 'SITE-ALX-02', 'Alexandria Logistics Hub',   'Borg El Arab Free Zone',          'Alexandria', 'Delta & Coast'),
    (3, 'SITE-GIZ-03', 'Giza Smart Office Campus',   'Smart Village Building B14',      'Giza',       'Greater Cairo')
ON CONFLICT (site_id) DO NOTHING;

INSERT INTO op.equipment (equipment_id, site_id, equipment_code, equipment_name, equipment_type, rated_power_kw, serial_number) VALUES
    (1,  1, 'EQ-CAI-HVAC-01', 'Central Chiller Unit A',      'HVAC',        85.0000, 'SN-CAI-001'),
    (2,  1, 'EQ-CAI-CNC-02',  'CNC Milling Line 1',          'Machinery',  110.0000, 'SN-CAI-002'),
    (3,  1, 'EQ-CAI-COMP-03', 'Air Compressor Bank',         'Machinery',   65.0000, 'SN-CAI-003'),
    (4,  1, 'EQ-CAI-LGT-04',  'Factory Floor LED Bay',       'Lighting',    28.0000, 'SN-CAI-004'),
    (5,  2, 'EQ-ALX-COLD-05', 'Cold Storage Freezer A',      'Refrigeration',95.0000,'SN-ALX-005'),
    (6,  2, 'EQ-ALX-CONV-06', 'Automated Sorting Conveyor',  'Machinery',   52.0000, 'SN-ALX-006'),
    (7,  2, 'EQ-ALX-EV-07',   'Electric Forklift Chargers',  'EV_Charging', 44.0000, 'SN-ALX-007'),
    (8,  3, 'EQ-GIZ-HVAC-08', 'Campus VRF Climate System',   'HVAC',        60.0000, 'SN-GIZ-008'),
    (9,  3, 'EQ-GIZ-SRV-09',  'Data Center Server Rack A',   'IT_Load',     48.0000, 'SN-GIZ-009'),
    (10, 3, 'EQ-GIZ-LGT-10',  'Smart Office Lighting Grid',  'Lighting',    22.0000, 'SN-GIZ-010')
ON CONFLICT (equipment_id) DO NOTHING;

INSERT INTO op.meters (meter_id, equipment_id, meter_code, meter_type, unit_of_measure) VALUES
    (101, 1,  'MTR-101', 'SMART_INTERVAL_15M', 'kWh'),
    (102, 2,  'MTR-102', 'SMART_INTERVAL_15M', 'kWh'),
    (103, 3,  'MTR-103', 'SMART_INTERVAL_15M', 'kWh'),
    (104, 4,  'MTR-104', 'SMART_INTERVAL_15M', 'kWh'),
    (105, 5,  'MTR-105', 'SMART_INTERVAL_15M', 'kWh'),
    (106, 6,  'MTR-106', 'SMART_INTERVAL_15M', 'kWh'),
    (107, 7,  'MTR-107', 'SMART_INTERVAL_15M', 'kWh'),
    (108, 8,  'MTR-108', 'SMART_INTERVAL_15M', 'kWh'),
    (109, 9,  'MTR-109', 'SMART_INTERVAL_15M', 'kWh'),
    (110, 10, 'MTR-110', 'SMART_INTERVAL_15M', 'kWh')
ON CONFLICT (meter_id) DO NOTHING;

-- Time-of-Use Tariffs (Egyptian Industrial Commercial Reference Rates in EGP/kWh)
INSERT INTO op.tariffs (tariff_id, tariff_code, tariff_name, tariff_type, rate_per_kwh, currency_code, start_hour_utc, end_hour_utc, effective_from) VALUES
    (1, 'TAR-OFFPEAK', 'Off-Peak Base Tariff (22:00-11:59 UTC)', 'OFF_PEAK', 1.8500, 'EGP', 22, 11, DATE '2026-01-01'),
    (2, 'TAR-PEAK',    'Peak Demand Tariff (12:00-21:59 UTC)',   'PEAK',     3.2500, 'EGP', 12, 21, DATE '2026-01-01')
ON CONFLICT (tariff_id) DO NOTHING;

-- Advance identity sequences past seeded IDs
SELECT setval(pg_get_serial_sequence('op.sites',     'site_id'),      COALESCE((SELECT MAX(site_id)      FROM op.sites), 1));
SELECT setval(pg_get_serial_sequence('op.equipment', 'equipment_id'), COALESCE((SELECT MAX(equipment_id) FROM op.equipment), 1));
SELECT setval(pg_get_serial_sequence('op.meters',    'meter_id'),     COALESCE((SELECT MAX(meter_id)     FROM op.meters), 1));
SELECT setval(pg_get_serial_sequence('op.tariffs',   'tariff_id'),    COALESCE((SELECT MAX(tariff_id)    FROM op.tariffs), 1));
