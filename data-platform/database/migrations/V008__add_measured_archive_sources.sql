-- Real archived measurements, truthful geography, provenance and partial channels.
-- Historical replay only: no currently connected physical meter is asserted.

ALTER TABLE op.energy_readings ALTER COLUMN voltage_v DROP NOT NULL;
ALTER TABLE op.energy_readings ALTER COLUMN current_a DROP NOT NULL;
ALTER TABLE op.energy_readings ALTER COLUMN power_w DROP NOT NULL;
ALTER TABLE op.equipment ALTER COLUMN rated_power_kw DROP NOT NULL;
ALTER TABLE dw.fact_energy_consumption ALTER COLUMN power_w DROP NOT NULL;
ALTER TABLE dw.fact_energy_consumption ALTER COLUMN voltage_v DROP NOT NULL;
ALTER TABLE dw.fact_energy_consumption ALTER COLUMN current_a DROP NOT NULL;
ALTER TABLE dw.fact_energy_consumption ALTER COLUMN cost_amount_egp DROP NOT NULL;
ALTER TABLE dw.dim_equipment ALTER COLUMN rated_power_kw DROP NOT NULL;

ALTER TABLE op.meters ADD COLUMN threshold_kwh NUMERIC(18,4) NOT NULL DEFAULT 18.0000 CHECK (threshold_kwh > 0);
ALTER TABLE op.meters ADD COLUMN sustained_threshold_kwh NUMERIC(18,4) NOT NULL DEFAULT 14.0000 CHECK (sustained_threshold_kwh > 0);

ALTER TABLE op.telemetry_sources ADD COLUMN measurement_origin VARCHAR(24) NOT NULL DEFAULT 'SYNTHETIC';
ALTER TABLE op.telemetry_sources ADD COLUMN provenance_url VARCHAR(500);
ALTER TABLE op.telemetry_sources ADD COLUMN license_name VARCHAR(80);
ALTER TABLE op.telemetry_sources ADD COLUMN source_timezone VARCHAR(80) NOT NULL DEFAULT 'UTC';
ALTER TABLE op.telemetry_sources ADD COLUMN archive_period VARCHAR(120);
ALTER TABLE op.telemetry_sources ADD COLUMN derivation_note VARCHAR(500);
ALTER TABLE op.telemetry_sources ADD CONSTRAINT ck_op_source_measurement_origin
  CHECK (measurement_origin IN ('SYNTHETIC', 'MEASURED_ARCHIVE'));

INSERT INTO op.sites (site_id, site_code, site_name, address, city, region) VALUES
 (4, 'SITE-SCE-04', 'Sceaux Household · UCI Archive', 'Exact address not published; pseudonymous household', 'Sceaux', 'Île-de-France, France'),
 (5, 'SITE-LCL-05', 'Low Carbon London Homes · Archive', 'Pseudonymous households; no street addresses published', 'London', 'England, United Kingdom'),
 (6, 'SITE-AUS-06', 'Ausgrid Solar Homes · NSW Archive', 'Pseudonymous households; postcode-level detail not asserted here', 'New South Wales', 'Australia')
ON CONFLICT (site_id) DO NOTHING;

INSERT INTO op.equipment (equipment_id, site_id, equipment_code, equipment_name, equipment_type, rated_power_kw, serial_number) VALUES
 (11, 4, 'EQ-UCI-01', 'Sceaux whole-home meter', 'Residential aggregate', NULL, 'UCI-MAIN'),
 (12, 4, 'EQ-UCI-02', 'Sceaux kitchen submeter', 'Kitchen circuit', NULL, 'UCI-SUB1'),
 (13, 4, 'EQ-UCI-03', 'Sceaux laundry submeter', 'Laundry circuit', NULL, 'UCI-SUB2'),
 (14, 4, 'EQ-UCI-04', 'Sceaux water heater / AC submeter', 'Water heater and AC circuit', NULL, 'UCI-SUB3'),
 (15, 5, 'EQ-LCL-01', 'London household MAC000002', 'Residential aggregate', NULL, 'MAC000002'),
 (16, 5, 'EQ-LCL-02', 'London household MAC001074', 'Residential aggregate', NULL, 'MAC001074'),
 (17, 5, 'EQ-LCL-03', 'London household MAC003422', 'Residential aggregate', NULL, 'MAC003422'),
 (18, 5, 'EQ-LCL-04', 'London household MAC003423', 'Residential aggregate', NULL, 'MAC003423'),
 (19, 5, 'EQ-LCL-05', 'London household MAC003428', 'Residential aggregate', NULL, 'MAC003428'),
 (20, 5, 'EQ-LCL-06', 'London household MAC003449', 'Residential aggregate', NULL, 'MAC003449'),
 (21, 5, 'EQ-LCL-07', 'London household MAC003463', 'Residential aggregate', NULL, 'MAC003463'),
 (22, 5, 'EQ-LCL-08', 'London household MAC003482', 'Residential aggregate', NULL, 'MAC003482'),
 (23, 5, 'EQ-LCL-09', 'London household MAC003553', 'Residential aggregate', NULL, 'MAC003553'),
 (24, 5, 'EQ-LCL-10', 'London household MAC003557', 'Residential aggregate', NULL, 'MAC003557'),
 (25, 5, 'EQ-LCL-11', 'London household MAC003566', 'Residential aggregate', NULL, 'MAC003566'),
 (26, 5, 'EQ-LCL-12', 'London household MAC003579', 'Residential aggregate', NULL, 'MAC003579'),
 (27, 6, 'EQ-AUS-5', 'NSW solar home 5 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-5'),
 (28, 6, 'EQ-AUS-10', 'NSW solar home 10 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-10'),
 (29, 6, 'EQ-AUS-25', 'NSW solar home 25 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-25'),
 (30, 6, 'EQ-AUS-26', 'NSW solar home 26 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-26'),
 (31, 6, 'EQ-AUS-29', 'NSW solar home 29 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-29'),
 (32, 6, 'EQ-AUS-53', 'NSW solar home 53 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-53'),
 (33, 6, 'EQ-AUS-63', 'NSW solar home 63 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-63'),
 (34, 6, 'EQ-AUS-74', 'NSW solar home 74 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-74'),
 (35, 6, 'EQ-AUS-75', 'NSW solar home 75 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-75'),
 (36, 6, 'EQ-AUS-76', 'NSW solar home 76 · general load', 'Residential aggregate plus controlled load', NULL, 'AUSGRID-76')
ON CONFLICT (equipment_id) DO NOTHING;

INSERT INTO op.telemetry_sources
 (source_id, source_name, short_name, source_mode, protocol, source_field, description, site_id,
  measurement_origin, provenance_url, license_name, source_timezone, archive_period, derivation_note)
VALUES
 ('uci-sceaux-json', 'UCI Sceaux Household Archive', 'Sceaux · UCI', 'STREAM', 'HTTPS replay · semicolon text → JSON',
  'Global_active_power + Sub_metering_*', 'Archived real household measurements replayed over authenticated HTTP; not a live household connection.', 4,
  'MEASURED_ARCHIVE', 'https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption', 'CC BY 4.0', 'Europe/Paris', '2006-12-16 · 600 one-minute rows',
  'Main kWh = measured mean kW × 1/60 h; submeter mean W = measured Wh × 60. Unmeasured submeter V/A stay null.'),
 ('london-lcl-csv', 'Low Carbon London Smart Meters', 'London · LCL', 'STREAM', 'HTTPS replay · source CSV',
  'energy(kWh/hh) → energyKwh', 'Archived real half-hour kWh from pseudonymous London homes; finite replay, not a utility feed.', 5,
  'MEASURED_ARCHIVE', 'https://data.london.gov.uk/dataset/smartmeter-energy-use-data-in-london-households/', 'CC BY 4.0', 'UTC (fixed GMT archive)', '2012–2013 · 48 intervals per selected home',
  'No power, voltage or current channel is supplied by this excerpt; all three remain null. No interval energy derivation.'),
 ('ausgrid-nsw-json', 'Ausgrid NSW Solar Home Load Archive', 'NSW · Ausgrid', 'STREAM', 'HTTPS replay · hourly CSV → compact JSON',
  'load_kw → powerW + interval kWh', 'Third-party hourly aggregation of real Ausgrid measured half-hours, replayed as load only; PV is not consumption.', 6,
  'MEASURED_ARCHIVE', 'https://data.gov.au/data/dataset/nsw-solar-home-electricty-data', 'CC BY 3.0 AU', 'Australia/Sydney', '2010-07 · 48 hourly rows per selected home',
  'Mirror derives hourly mean load from measured half-hours. kWh/hour equals mean kW for one hour; V/A remain null.')
ON CONFLICT (source_id) DO NOTHING;

INSERT INTO op.meters (meter_id, equipment_id, meter_code, meter_type, unit_of_measure, source_id, threshold_kwh, sustained_threshold_kwh) VALUES
 (201, 11, 'UCI-SCEAUX-MAIN', 'RESIDENTIAL_1M', 'kWh', 'uci-sceaux-json', 0.1, 0.09),
 (202, 12, 'UCI-SCEAUX-SUB1', 'SUBMETER_WH_1M', 'kWh', 'uci-sceaux-json', 0.001, 0.0008),
 (203, 13, 'UCI-SCEAUX-SUB2', 'SUBMETER_WH_1M', 'kWh', 'uci-sceaux-json', 0.02, 0.015),
 (204, 14, 'UCI-SCEAUX-SUB3', 'SUBMETER_WH_1M', 'kWh', 'uci-sceaux-json', 0.01, 0.008),
 (301, 15, 'LCL-MAC000002', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (302, 16, 'LCL-MAC001074', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (303, 17, 'LCL-MAC003422', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (304, 18, 'LCL-MAC003423', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (305, 19, 'LCL-MAC003428', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (306, 20, 'LCL-MAC003449', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (307, 21, 'LCL-MAC003463', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (308, 22, 'LCL-MAC003482', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (309, 23, 'LCL-MAC003553', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (310, 24, 'LCL-MAC003557', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (311, 25, 'LCL-MAC003566', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (312, 26, 'LCL-MAC003579', 'RESIDENTIAL_30M', 'kWh', 'london-lcl-csv', 1.5, 1.4),
 (401, 27, 'AUSGRID-5-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (402, 28, 'AUSGRID-10-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (403, 29, 'AUSGRID-25-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (404, 30, 'AUSGRID-26-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (405, 31, 'AUSGRID-29-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (406, 32, 'AUSGRID-53-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (407, 33, 'AUSGRID-63-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (408, 34, 'AUSGRID-74-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (409, 35, 'AUSGRID-75-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5),
 (410, 36, 'AUSGRID-76-LOAD', 'RESIDENTIAL_1H_DERIVED', 'kWh', 'ausgrid-nsw-json', 4.0, 3.5)
ON CONFLICT (meter_id) DO NOTHING;

INSERT INTO op.tariffs (tariff_id, tariff_code, tariff_name, tariff_type, rate_per_kwh, currency_code, start_hour_utc, end_hour_utc, effective_from)
VALUES (3, 'ARCHIVE-COST-NA', 'Measured archive · cost not estimated', 'STANDARD', 0, 'XXX', 0, 23, DATE '2006-01-01')
ON CONFLICT (tariff_id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('op.sites', 'site_id'), (SELECT MAX(site_id) FROM op.sites));
SELECT setval(pg_get_serial_sequence('op.equipment', 'equipment_id'), (SELECT MAX(equipment_id) FROM op.equipment));
SELECT setval(pg_get_serial_sequence('op.meters', 'meter_id'), (SELECT MAX(meter_id) FROM op.meters));
SELECT setval(pg_get_serial_sequence('op.tariffs', 'tariff_id'), (SELECT MAX(tariff_id) FROM op.tariffs));
