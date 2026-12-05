# Data Warehouse Implementation & Verification Handoff — 2026-12-03

> **Follow-up:** This is the original DW implementation snapshot. Power BI Task 7 source has since been added in [`2026-12-03-power-bi-task7-pbip.md`](./2026-12-03-power-bi-task7-pbip.md); its Desktop/Service evidence remains unverified.

## Scope and destination boundaries

The independent `/data-warehouse` presentation is implemented as an overview plus eight chapter routes. It does not reuse or alter the independent ASE chapter flow, and it is not presented as the functional `/platform` workspace.

| Destination | Status |
| --- | --- |
| `/platform` | Operational Spring/PostgreSQL/SSE vertical slice previously verified locally and in CI. Synthetic measurements; public deployment remains pending. |
| `/data-warehouse` | Eight implemented chapters with executed PostgreSQL/OLAP snapshot evidence and interactive exploration. |
| `/software-engineering` | Independent cover route; deep ASE chapters remain planned. |

## Implemented DW chapters

1. `/data-warehouse/sources` — heterogeneous source inventory, layered architecture, OLTP/OLAP distinction, and interactive source-to-canonical mapping.
2. `/data-warehouse/ingestion` — explicit operational stream versus historian batch paths, canonical contracts, and staging boundaries.
3. `/data-warehouse/quality` — quality gates, rejection-reason explorer, quarantine evidence, and zero-silent-drop equation.
4. `/data-warehouse/etl` — watermark/transaction semantics, replay explainer, reconciliation SQL, and actual same-batch replay results.
5. `/data-warehouse/model` — declared fact grain, six-dimension interactive star, measures, lineage, design trade-offs, and indexes.
6. `/data-warehouse/olap` — roll-up, drill-down, slice, dice, and pivot over executed result sets; local filtering and visible-row CSV export.
7. `/data-warehouse/analytics` — SQL-backed management dashboard, hourly/site/equipment exploration, decision insights, and Power BI status.
8. `/data-warehouse/lectures` — searchable DW-01–DW-13 mapping, verified Assignment 2 task mapping, citation register, and oral-defense checklist.

## Real PostgreSQL evidence

The following was executed against local PostgreSQL 16.11 in database `postgres`, using the deterministic seed-42 fixture and batch `DW-LOCAL-10K-20261203-A`. It is a recorded/static UI snapshot, not a live browser connection.

| Evidence | Executed result |
| --- | ---: |
| Source CSV rows | 10,605 |
| Accepted facts | 10,560 |
| Quarantine rows | 45 |
| Quality pass rate | 99.58% |
| CountDiff | 0 |
| KwhDiff | 0.0000 |
| Reconciliation status | `REVIEW_NEEDED` |
| Total energy | 66,107.8070 kWh |
| Total cost | 167,075.49 EGP |
| Peak demand | 88.1781 kW |
| Peak-tariff energy / share | 31,982.8425 kWh / 48.38% |
| Peak-tariff cost / share | 103,944.29 EGP / 62.21% |
| Watermark | 2026-11-30T23:45:00Z |
| Last accepted source ID | 10,560 |

`REVIEW_NEEDED` is intentional: the accounting balance is zero, but 45 rows still need review.

### Exact replay

The same batch was executed twice. After the second load, counts remained:

| Object | Count | Interpretation |
| --- | ---: | --- |
| `dw.fact_energy_consumption` for batch | 10,560 | No duplicate facts |
| `dw.stg_energy_readings` for batch | 10,560 | Current-batch staging replaced safely |
| `dw.quarantine` for batch | 45 | Rejects did not accumulate to 90 |
| `dw.reconciliation_runs` for batch | 1 | Reconciliation upsert remained idempotent |

Replay cleanup and load changes commit in one transaction. Staging and quarantine both retain `source_system = historian-csv`; the fact table keeps the unique historian `source_reading_id`, `batch_id`, and a separate `(meter_key, date_key, time_key)` uniqueness constraint. Transform-time duplicate detection uses `(meter_id, reading_timestamp_utc)`. This proves same-batch recovery/idempotency; it does not claim exactly-once distributed streaming or late-arriving SCD handling.

### Quarantine and dimensions

- Quarantine: 20 `DUPLICATE_READING`, 12 `NEGATIVE_KWH`, 8 `UNKNOWN_ENTITY`, 5 `INVALID_TIMESTAMP`.
- Dimensions: 11 date, 96 time, 3 site, 10 equipment, 10 meter, and 2 tariff rows (batch scope: the synthetic 10K batch touches 3 of the 6 registered sites and 10 of its 36 meters; the operational registry is unchanged).
- OLAP execution: 15 ROLLUP rows, 264 day/hour drill-down rows, 10 peak-slice rows, 6 dice rows, and 21 GROUPING SETS rows; the ROLLUP and GROUPING SETS grand totals both reconcile to 66,107.8070 kWh.
- Site totals: Cairo 28,352.4915 kWh / 72,560.57 EGP; Alexandria 24,593.8179 / 61,743.04; Giza 13,161.4976 / 32,771.88.
- Equipment leaders: Cold Storage Freezer A 17,025.4820 kWh; CNC Milling Line 1 12,101.7653; Data Center Server Rack A 9,504.0588.

## Database and CI changes

- `V007__fix_reconciliation_conflict_target.sql` fixes the real PostgreSQL defects exposed by execution: the ambiguous reconciliation `ON CONFLICT (batch_id)` and the incorrect function return query.
- `data-platform/etl/pipeline.py` scopes replay cleanup to the current batch inside the load transaction.
- `MultiSourceEndToEndIntegrationTest` exercises the reconciliation insert/upsert through Spring JDBC with typed timestamps and decimal parameters.
- The Python CI job now starts PostgreSQL 16, applies clean migrations, loads the same 10K batch twice, and runs `tests/smoke/dw_postgres_smoke.py` for reconciliation, idempotency, dimensions, semantic views, and ROLLUP.
- `tests/smoke/apply_postgres_migrations.py` prepares only the isolated Python smoke database. Flyway remains the application deployment mechanism and is separately verified by the Spring/production-container jobs.

CI run `47226274417` proved the new Python/PostgreSQL ETL-replay-OLAP job green and exposed a test-only JDBC type inference error in the newly added Spring reconciliation test. After the test was corrected to supply `Timestamp` and `BigDecimal` parameters, full CI run **`47233285163` passed all jobs**: Python ETL/replay/OLAP, Next.js lint/typecheck/22 tests/build/audit, Spring unit + real PostgreSQL reconciliation/integration tests, packaged HTTP→DB→alert→SSE smoke, and production-container HTTP/SSE smoke. This remains deployment-readiness evidence, not public deployment acceptance.

## Lecture and assignment evidence

The chapter map cites the verified scope of:

- `Lecture#0-Data Warehouse-Introduction.pdf` — objectives, major areas, weekly topics, suggested practical component, page-12 assessment, and page-13 Power BI reference.
- `Lecture#1-DWIntroduction.pdf` — heterogeneous information sources, unified access, query-driven integration, and warehousing approach.
- `Assignment (1) DataWare House.pdf` and `Assignment (2) DataWare house.pdf` — direct visual verification is recorded with exact pages in `docs/analysis/VISUAL_VERIFICATION_ADDENDUM.md`.

The older discovery register’s unreadable-assignment limitation is explicitly marked as superseded. Assignment 2’s ABC Retail domain is not silently presented as a professor-approved Smart Energy brief; domain substitution remains an instructor-confirmation item.

## Presentation verification

Executed locally after implementing the chapters:

- ESLint and TypeScript gates.
- Existing platform regression tests plus DW evidence-invariant and OLAP interaction tests.
- Next.js production build with all nine DW routes statically generated.
- Real Chromium checks of every DW route at 1440px and 390px in development and again against the optimized production preview, with no document-level overflow or browser console/page errors.
- Source mapping, quality rule selection, ETL replay explainer, star-schema inspector, OLAP filters/reset, lecture search/reset, and analytics metric/site interactions.
- Filtered Cairo peak-slice CSV download checked to contain the three visible Cairo rows and exclude Alexandria’s cold-storage row.
- Mobile DW navigation open/close behavior.

## Explicit non-claims and remaining work

- The 10K readings are deterministic synthetic measurements, not physical meters or online feeds.
- Browser charts/tables use an executed static snapshot; they do not issue live public SQL queries.
- At the time of this original handoff, no `.pbix`, Power BI Service report, Power BI connection test, or Power BI screenshot was claimed. The follow-up PBIP source now exists; Desktop/Service evidence is still not claimed. `POWER_BI_INTEGRATION_GUIDE.md` includes the exact totals required for acceptance.
- Public Render/PostgreSQL deployment and its durable public SSE checklist remain pending. Vercel remains unavailable.
- SCD Type 2, predictive analysis, a second snowflake implementation, and advanced measured tuning are not claimed.
- Deep ASE chapters remain independent future work.
