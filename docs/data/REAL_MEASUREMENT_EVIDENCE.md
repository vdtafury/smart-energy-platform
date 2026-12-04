# Executed real-measurement verification

Verified on 2026-12-04 UTC against a fresh PostgreSQL 16.11 database and the CI-built Spring Boot runtime. This is **finite replay of archived household measurements**, not current physical-device connectivity. Existing synthetic operational and warehouse results are preserved separately.

## Verified runtime and database

- Implementation compile/integration checkpoint: GitHub Actions run `47240278565`, commit `c96b9ff`, completed successfully.
- Final four-job CI: GitHub Actions run `47248648344`, commit `f208364`, completed successfully: Spring/PostgreSQL/container, Python ETL, Next.js, and measured-archive HTTP/SSE/double-ETL gates all passed. The dedicated CI archive gate replays 12 accepted events; the separate full local replay below covers all 3,456.
- Runtime JAR: 63 MiB, SHA-256 `fa4f4b9d489abc8a47d14c2a4063f9617c58cce4f23a92f01fc8441c1eb2deb5`.
- That exact JAR was reconstructed from export run `47241312558`, verified by digest, and started locally on Java 21.
- A new `smart_energy_real_local` database was migrated by the application's Flyway integration through V001–V008; no hand-written operational readings were inserted.
- After migration, the registry contained six sites, 36 equipment/meter pairs, 26 real-source meters, seven sources, and three measured archives.

## Full authenticated HTTP replay

Command:

```bash
python3 tools/producers/real_data_producer.py \
  --interval 0 --verify-replay \
  --audit-json /tmp/smart-energy-full-real-replay.json
```

The concurrent producer sent all 3,456 events and one exact retry for each source through the authenticated ingestion endpoints. Result:

| Outcome | Count |
|---|---:|
| Accepted measurements | 3,456 |
| Exact retries ignored | 3 |
| Rejected | 0 |
| Transport errors | 0 |
| Total outcomes | 3,459 |
| Elapsed seconds | 255.119 |

Persisted accepted readings by source were UCI Sceaux 2,400, Low Carbon London 576, and processed Ausgrid 480. All 26 real-source meters reported. Two further exact retries were submitted for browser-window verification: both were duplicate-ignored and did not add readings.

An authenticated `tests/smoke/sse_capture.py` listener observed UCI, London, and Ausgrid post-commit SSE events and returned `PASS`. Two additional exact browser retries do not weaken the three-source assertion: their corresponding original events were already observed during the full run.

## Full operational export and double warehouse load

The real readings were selected from `op.energy_readings` by `data-platform/etl/export_operational_readings.py`, not taken directly from producer fixture payloads. `data-platform/etl/pipeline.py` then ran twice with batch `ETL-REAL-ARCHIVE-FULL-001`.

`tests/smoke/real_archive_dw_smoke.py` returned `PASS`:

- 3,456 source events, 3,456 facts, 0 quarantine;
- count difference 0 and kWh difference `0.0000`, reconciliation `MATCHED`;
- one exact replay run and no double-loaded facts;
- **1,022.6984 kWh** across the three measured archives;
- 0 foreign archive facts assigned an EGP cost;
- 0 London rows with fabricated power, voltage, or current;
- 3,456 original measurement timestamps earlier than replay reception;
- geography retained as Sceaux (2,400 facts), London (576), and New South Wales (480).

Real-source thresholds generated 815 operational alerts. Browser lifecycle QA resolved three real-source alerts during repeated runs; 812 remained open at the final audit. These are application threshold events, not claims about household safety or utility faults.

## Single-reading lineage used by Presentation Mode

A subsequent read-only query against the same populated local PostgreSQL database joined `op.telemetry_events`, `op.energy_readings`, `dw.fact_energy_consumption`, and all six dimensions for `UCI-20061216T162700Z-MAIN`. It confirmed one continuous persisted trace rather than a presentation-only fixture:

- accepted operational `reading_id = 30`, meter `201`, observation `2006-12-16 16:27:00+00:00`;
- `233.7400 V`, `23.0000 A`, `5388.0000 W`, and `0.0898 kWh` in the operational row;
- `energy_fact_key = 44`, `source_reading_id = 30`, `energy_consumed_kwh = 0.0898`, `power_w = 5388.0000`, and batch `ETL-REAL-ARCHIVE-FULL-001` in the fact row;
- date/time keys `20061216 / 1627` resolving to `2006-12-16 / 16:27:00` and `Afternoon`;
- site/equipment/meter/tariff keys `4 / 11 / 11 / 3`, resolving to Sceaux in Île-de-France, France; Residential aggregate; `UCI-SCEAUX-MAIN`; and `ARCHIVE-COST-NA` with currency `XXX`.

The 0.0898 kWh value is the measured mean `5.388 kW × 1/60 h`. Its replay-specific database IDs are not universal identities across a fresh database. This query verifies operational-to-fact persistence; it does not add a new live-device or public-deployment claim.

## Live-workspace browser QA

The optimized Next.js application was exercised against the populated database at desktop and 390 px mobile widths. Passing checks included:

- six sites, 36 meters, seven adapters, and 12 London assets with unpublished rated power shown as `Not published`;
- all three measured-archive source cards, licences, provenance links, and derivation notes;
- London optional channels displayed as `not measured`, with no zero-power fabrication;
- Ausgrid power and energy retained separately;
- exported CSV retained source IDs and `NOT_MEASURED` fields;
- London archive energy displayed without an invented EGP estimate;
- real alert acknowledge → resolve lifecycle persisted across reload;
- no document-level horizontal overflow at 390 px;
- the separately authenticated Cairo operator saw only Cairo, not archive sites;
- no browser console errors or uncaught page errors.

The final presentation preserves four decimal places where sub-1 kWh values need them (up to four, without forcing trailing zeroes). Archive cards say `ARCHIVE REPLAY`; source health says `REPLAY`. `LIVE` describes the application transport/workspace, never a present-day household device connection.

## Regression and deployment boundaries

Final local gates passed: frontend lint, strict TypeScript, 24 tests and production build; 11 producer tests (eight real plus three synthetic regressions); nine ETL tests (five existing plus four real-archive cases); and workflow YAML parsing. All nine static data-warehouse routes and their real-source explorer interactions were also checked on desktop/mobile.

The public Vercel/Render URLs were not redeployed or freshly exercised as part of this evidence run. Local/CI replay and browser evidence must not be represented as public-deployment or live-device evidence. See [provenance and derivation guide](REAL_MEASURED_DATA.md) and [integration contracts](../architecture/INTEGRATION_CONTRACTS.md).
