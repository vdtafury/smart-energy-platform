# Power BI Assignment 2 / Task 7 — PBIP Implementation Handoff

> **Date:** 2026-12-03
> **Requirement:** DW-12 / Assignment 2 Task 7 (15 marks)
> **Status:** **PBIP source implemented + static contract checked + canonical PostgreSQL acceptance passed; Power BI Desktop and Service evidence unverified.**

## Delivered source

The editable project is:

```text
data-platform/analytics/powerbi/SmartEnergy.pbip
```

It contains:

- `SmartEnergy.Report/` — enhanced PBIR 4.0 report source, two 1280×720 pages, 31 visual containers, shared base theme, and report/page metadata.
- `SmartEnergy.SemanticModel/` — PBISM 4.2/TMDL source with six dimensions, the energy fact, reconciliation and quarantine tables, plus a calculated Measures table.
- Six explicit many-to-one, single-direction relationships from `fact_energy_consumption` to date, time, site, equipment, meter, and tariff dimensions.
- 19 DAX measures covering energy, cost, demand, tariff shares, active meters, fact coverage, and reconciliation.
- Import-mode PostgreSQL partitions over `dw.*` only. `fact_energy_consumption`, `reconciliation_runs`, and `quarantine` filter on `DwBatchId`.
- Text parameters `PgServer`, `PgDatabase`, and `DwBatchId`; no credentials are embedded.
- `SmartEnergyTheme.json` and a shared report base theme.

### Report pages

1. **Executive Dashboard** — Date/Site/Equipment type/Day period/Tariff slicers, four KPI cards, site energy/cost ranking, hourly tariff load, equipment energy/cost ranking, and Site × Day Period matrix.
2. **Data Quality & Reconciliation** — source/fact/quarantine/quality/difference cards, reconciliation table, quarantine reasons, status, active meters, latest UTC fact load, selected batch, and an evidence-boundary note.

The SQL-backed `/data-warehouse/analytics` page remains a separate static executed snapshot. It is not represented as a Power BI render.

## Executed checks

### Static PBIP contract

Command:

```bash
python3 data-platform/analytics/powerbi/validate_powerbi_project.py
```

Observed result: `PASS_STATIC_PBIP_CONTRACT` — 43 JSON documents parsed; 10 model tables; 6 relationships; 19 measures; 2 pages; 31 visuals; report/model field references resolved; `dw.*` boundary, no embedded credentials, and registered custom theme checked.

This is a custom structural/cross-reference check, **not** a Power BI Desktop compatibility test. The separate official JSON Schema result below validates document contracts, not the Power BI service-side engine.

### Official Microsoft JSON Schemas

Command (using a separate checkout of `microsoft/json-schemas`):

```bash
python3 data-platform/analytics/powerbi/validate_powerbi_schemas.py \
  --schema-root /path/to/json-schemas
```

Observed result: `PASS_OFFICIAL_JSON_SCHEMA` — **41 documents validated** against Microsoft's published schemas at checkout `c712c5386262bf5074d7c249c50b50d6a370e023`. This covers the PBIP, PBIR, PBISM, report/page metadata, all 31 visual containers, and platform metadata. It is not a Desktop open/refresh/render test or TMDL engine validation.

### Canonical PostgreSQL acceptance

Command (with the local development DSN supplied through the environment):

```bash
POSTGRES_DSN='host=127.0.0.1 port=5432 dbname=postgres user=YOUR_USER password=YOUR_LOCAL_PASSWORD' \
  python3 data-platform/analytics/powerbi_acceptance_smoke.py
```

Observed result: `PASS_POSTGRESQL_ACCEPTANCE` for `DW-LOCAL-10K-20261203-A`.

| Metric | Executed result |
| :--- | ---: |
| Source rows | 10,605 |
| Valid fact rows | 10,560 |
| Quarantine rows | 45 |
| Total energy | 66,107.8070 kWh |
| Total cost | 167,075.4931 raw / 167,075.49 EGP rounded display |
| Peak demand | 88.1780779 raw / 88.1781 kW rounded display |
| Peak-tariff energy share | 48.38% |
| Peak-tariff cost share | 62.21% |
| Quality pass rate | 99.58% |
| CountDiff / KwhDiff | 0 / 0.0000 |
| Reconciliation status | REVIEW_NEEDED |
| Active meters with facts | 10 (36 registered in the dimension) |

Quarantine reasons: 20 duplicate readings, 12 negative kWh, 8 unknown entities, and 5 invalid timestamps. `REVIEW_NEEDED` is intentional because quarantine is nonzero; zero mathematical differences do not make the batch `MATCHED`.

### Fresh CI-shaped rehearsal

A separate disposable PostgreSQL database was migrated from V001–V008, loaded twice with `ETL-CI-10K-IDEMPOTENCY`, and then removed. Both the existing `tests/smoke/dw_postgres_smoke.py` and the new PBIP static/PostgreSQL acceptance gates passed. The replay retained 10,560 facts, 10,560 staging rows, 45 quarantine rows, one reconciliation run, CountDiff 0, KwhDiff 0.0000, and 99.58% quality. This verifies the new CI commands against a clean 6-site/36-meter registry as well as the canonical local acceptance batch. The older full smoke's 6/36 registry assertions are not applicable to the smaller canonical local snapshot; its dedicated acceptance gate is the check used there.

## Required Windows finalization

1. Open the `.pbip` in a PBIP/enhanced-PBIR/TMDL-capable Power BI Desktop release on Windows.
2. Set `PgServer`, `PgDatabase`, and `DwBatchId`; configure a separately provisioned read-only PostgreSQL role and required connector/provider.
3. Refresh Import partitions and inspect Model view, all six relationships, both pages, slicer interactions, and measure values.
4. Reconcile the Desktop values against the SQL table above and record the actual refresh timestamp, Desktop version, and any errors.
5. Save a real `.pbix` through the approved academic handoff channel. Binary `.pbix`/`.pbit` files are ignored by the project and are not fabricated or committed here.
6. Capture genuine Model view and both report-page screenshots. Publish to Power BI Service only with an approved workspace/gateway and record the real result.

## Explicit non-claims

- No Power BI Desktop open, model load, connection test, refresh, or rendered screenshot was executed in this Linux environment.
- No `.pbix` or Power BI Service publication exists as a result of this change.
- Static JSON/TMDL checks and SQL acceptance do not prove Desktop compatibility or visual correctness.
- The batch is synthetic historical analytical evidence, not live physical-meter telemetry.
- Public deployment, NFR-001, stakeholder/instructor sign-off, and optional DW extensions remain separate open scope.

See [`../../data-platform/analytics/powerbi/README.md`](../../data-platform/analytics/powerbi/README.md) for the operator-facing guide.
