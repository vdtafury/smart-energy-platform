# Real Measured Energy Archives and Historical Replay

## Status and meaning

The platform includes **real historical meter measurements** from three public energy datasets. `real_data_producer.py` adapts their raw layouts and replays a finite, checksummed subset concurrently through authenticated HTTP into Spring Boot, PostgreSQL, alert rules, durable telemetry outcomes, SSE, and the warehouse ETL.

**This is not a live utility feed and no presently operating physical meter is connected.** “Live API” refers to the application's current HTTP/database/SSE execution. `reading_timestamp_utc` is the original observation interval; `received_at_utc` is the later replay reception time. They are never substituted for one another.

The three Egyptian sites remain explicitly **synthetic**. Foreign measurements retain their actual geography and are never relabelled as Egyptian readings.

## Registry scale

| Classification | Sites | Equipment / meters | Sources |
| --- | ---: | ---: | --- |
| Egyptian synthetic | Cairo, Alexandria, Giza | 10 / 10 | Cairo JSON, Alexandria compact JSON, Giza CSV |
| Real measured archives | Sceaux, London, New South Wales | 26 / 26 | UCI JSON, Low Carbon London CSV, Ausgrid compact JSON |
| **Total** | **6** | **36 / 36** | **6 streaming + 1 batch historian** |

The included real samples adapt to **3,456 events**: 2,400 UCI channel events from 600 raw minutes, 576 London half-hours, and 480 NSW hourly load rows.

## Sources, licenses, and transformations

Full machine-readable provenance, input hashes, output hashes, row counts, and mirror limitations are in [`tools/producers/fixtures/real/manifest.json`](../../tools/producers/fixtures/real/manifest.json).

| Source | Actual measurement and geography | License / attribution | Adaptation and limits |
| --- | --- | --- | --- |
| [UCI Individual Household Electric Power Consumption](https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption), DOI `10.24432/C58K54` | One-minute measurements from one Sceaux, France household: global active/reactive power, voltage, intensity, and three submeter Wh channels | **CC BY 4.0**; Georges Hebrail and Alice Berard / UCI | First 600 raw minutes. Naive local timestamps interpreted as `Europe/Paris`, then converted to UTC. Main interval kWh = measured mean kW × 1/60 h. Submeter mean W = measured Wh × 60. Those two fields are derived; submeter voltage/current are absent and stay null. A checksum-verified public GitHub mirror supplies the UCI ZIP. |
| [Low Carbon London SmartMeter data](https://data.london.gov.uk/dataset/smartmeter-energy-use-data-in-london-households/) | Half-hour kWh from pseudonymous London homes | **CC BY 4.0**; UK Power Networks / Greater London Authority | First 12 sorted household IDs and first 48 valid intervals per ID from a small public mirror excerpt. Fixed GMT source timestamps become UTC without BST adjustment. Power, voltage, and current were not supplied and stay null. **The mirror excerpt is not represented as a checksum-verified copy of the complete official 168-file archive.** |
| [Ausgrid Solar Home Electricity Data](https://data.gov.au/data/dataset/nsw-solar-home-electricty-data) | Real half-hour load and PV measurements from pseudonymous New South Wales solar homes | **CC BY 3.0 AU**; Ausgrid | First 10 sorted customers and first 48 rows per customer in a third-party hourly processed mirror. The mirror averages measured half-hours into hourly `load_kw`/`pv_kw`. Only load enters consumption facts; PV stays in the raw sample and is not added to consumption. One-hour kWh equals mean kW. Voltage/current stay null. **This is a derived third-party aggregation, not a direct current utility download.** |

No values are interpolated, imputed, outlier-smoothed, randomly generated, or geographically reassigned. Genuine zeroes remain numeric zero. Missing channels remain null / “not measured,” not zero.

## Reproduce the subsets

The small raw-layout samples and manifest are committed; replay requires no download. To regenerate them, keep large downloads outside Git:

```bash
python3 tools/producers/prepare_real_samples.py \
  --raw-dir /tmp/smart-energy-real-raw \
  --download
```

The tool verifies the three raw SHA-256 hashes, applies the deterministic selection above, rewrites the small samples, and checks their hashes and row counts. It supports authenticated `gh api` as a fallback when raw GitHub downloads are restricted. The source/manifest hashes make unintended fixture changes fail closed.

## Replay through the real operational pipeline

Apply migrations through **V008**, start the backend with demo users enabled, then run:

```bash
export SMART_ENERGY_BASE_URL=http://127.0.0.1:8080
export SMART_ENERGY_USERNAME=admin
export SMART_ENERGY_PASSWORD='YOUR_LOCAL_ADMIN_PASSWORD'

# Finite full replay; three adapter workers run concurrently.
python3 tools/producers/real_data_producer.py \
  --interval 0.02 \
  --verify-replay \
  --audit-json /tmp/smart-energy-real-replay.json
```

Useful controls:

- `--source uci-sceaux-json` (repeatable) selects a subset of adapters.
- `--max-events 20` limits events **per source**; `--skip 20` selects a later offset.
- `--interval 0` removes inter-post delay; `--dry-run` validates without HTTP.
- `--verify-replay` reposts the first selected event per source and requires `DUPLICATE_IGNORED`.
- Repeating the same sample intentionally produces duplicates, not new measurement times. Use `--skip`/`--max-events` to select unreplayed events.

The audit records source event ID, meter, original UTC timestamp, API result, reading ID, and triggered alerts. It explicitly sets `live_physical_devices_connected: false`.

## Measurement and alert semantics

- `energy_kwh` is required and non-negative. Power, voltage, and current are optional, but if present must be parseable and non-negative.
- V008 adds per-meter interval and sustained-consumption thresholds. The Egyptian industrial defaults remain 18/14 kWh. Real household meters use smaller configured demonstration policies suitable for one-minute, half-hour, or hourly intervals.
- These thresholds are **platform operating policies**, not diagnoses made by the source studies and not proof of physical faults.
- Foreign archived rows use the `ARCHIVE-COST-NA` tariff dimension and null `cost_amount_egp`. The EGP schedule applies only to Egyptian synthetic sites; no unverified French, UK, Australian, or converted EGP price is invented.
- Equipment nameplate ratings that the archives do not publish remain null and display as “Not published.”

## Warehouse execution

Export the stable operational projection, run the same batch twice for exact-replay evidence, then execute the real-data smoke gate:

```bash
export POSTGRES_DSN=postgresql://postgres:postgres@127.0.0.1:5432/postgres
export REAL_DW_BATCH_ID=ETL-REAL-ARCHIVE-001

python3 data-platform/etl/export_operational_readings.py \
  --source uci-sceaux-json --source london-lcl-csv --source ausgrid-nsw-json \
  --output /tmp/smart-energy-real-readings.csv
python3 data-platform/etl/pipeline.py --csv /tmp/smart-energy-real-readings.csv --batch-id "$REAL_DW_BATCH_ID"
python3 data-platform/etl/pipeline.py --csv /tmp/smart-energy-real-readings.csv --batch-id "$REAL_DW_BATCH_ID"
python3 tests/smoke/real_archive_dw_smoke.py
```

The gate checks operational-to-staging value/timestamp equality, all three source lineages and actual geographies, zero unexplained loss, exact replay, null foreign costs, London's absent channels, source provenance, and original observation time preceding replay reception.

## What remains external

Physical device credentials/gateways, a utility API agreement, a continuously refreshed licensed feed, production hosting, and Power BI publication are not supplied by these archives. Adding them requires separate connector, secrets, availability, license, and deployment verification. The static `/data-warehouse` snapshot remains labelled synthetic; it is not silently converted into a live real-data BI feed.
