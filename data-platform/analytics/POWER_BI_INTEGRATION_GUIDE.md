# Power BI Desktop Integration Guide (Windows Teammate — DW Task 7)

> **Purpose:** Deliver Assignment 2 Task 7 (15 marks) through an editable Power BI project connected by definition to the canonical **PostgreSQL 16 `dw.*` Star Schema & Semantic Views** (`V002` + `V004`) and the Lecture #0 BI component.
>
> **Current status:** **PBIP authored and statically checked; Power BI Desktop open/refresh/render and Service publication remain unverified.** The source project is [`powerbi/SmartEnergy.pbip`](./powerbi/SmartEnergy.pbip), with the handoff in [`powerbi/README.md`](./powerbi/README.md). No `.pbix`, Power BI connection test, Service publication, or Power BI screenshot is claimed. The SQL-backed web fallback at `/data-warehouse/analytics` is not a Power BI substitute.
>
> **Security:** The migrations do not provision a `bi_readonly_user`. Create a least-privilege read-only role in the target environment rather than reusing application credentials. No password is embedded in the PBIP source.

---

## 1. Open the authored PBIP project

1. On Windows, install a Power BI Desktop release supporting PBIP, enhanced PBIR, and TMDL, plus any required PostgreSQL connector/provider.
2. Open **`data-platform/analytics/powerbi/SmartEnergy.pbip`** in Power BI Desktop. The report uses **Import** partitions for a reproducible snapshot.
3. In **Transform data → Manage parameters**, set:
   - **`PgServer`** — actual PostgreSQL host and port. The source default is `127.0.0.1:5432`; use the real Windows/hosted hostname when appropriate.
   - **`PgDatabase`** — actual target database. The verified local execution used `postgres`; deployment may use another administrator-selected name. Do not assume `smart_energy_platform` exists.
   - **`DwBatchId`** — `DW-LOCAL-10K-20261203-A` for the canonical acceptance snapshot, or another populated governed batch after updating the acceptance expectation.
4. In **Data source settings**, enter a separately provisioned read-only BI role with `SELECT` on the required `dw.*` objects. Do not commit its password or reuse the Spring application account.
5. Refresh and inspect Desktop diagnostics. Static source validation cannot prove that a particular Desktop build opens the project, loads the PostgreSQL driver, or renders a visual.

The model imports the six dimensions, `fact_energy_consumption`, `reconciliation_runs`, and `quarantine`; a calculated `Measures` table holds the DAX. The fact/reconciliation/quarantine imports are filtered by `DwBatchId`. The optional `dw.vw_*` views remain canonical SQL evidence and can be queried independently; they are not silently substituted for the star model.

## 2. Verify the six star relationships

Verify many-to-one (`*:1` fact-to-dimension, displayed as `1:*` from each dimension) and single-direction filters from all six dimensions into `dw.fact_energy_consumption`:

- `dw.dim_date[date_key]` → `fact_energy_consumption[date_key]`
- `dw.dim_time[time_key]` → `fact_energy_consumption[time_key]`
- `dw.dim_site[site_key]` → `fact_energy_consumption[site_key]`
- `dw.dim_equipment[equipment_key]` → `fact_energy_consumption[equipment_key]`
- `dw.dim_meter[meter_key]` → `fact_energy_consumption[meter_key]`
- `dw.dim_tariff[tariff_key]` → `fact_energy_consumption[tariff_key]`

The TMDL source declares these relationships explicitly. Capture a real Model view screenshot only after Desktop has loaded them.

## 3. DAX measures

The project contains 19 measures. The core definitions are:

```dax
Total Energy (kWh) = SUM('fact_energy_consumption'[energy_consumed_kwh])
Total Cost (EGP) = SUM('fact_energy_consumption'[cost_amount_egp])
Peak Demand (kW) = MAX('fact_energy_consumption'[power_w]) / 1000
Peak Tariff Cost Share = DIVIDE([Peak Cost (EGP)], [Total Cost (EGP)], 0)
Peak Tariff Energy Share = DIVIDE([Peak Energy (kWh)], [Total Energy (kWh)], 0)
Quality Pass Rate = DIVIDE([Valid Fact Rows], [Source Rows], 0)
```

`Peak Energy (kWh)` and `Peak Cost (EGP)` use `CALCULATE` with `dim_tariff[tariff_type] = "PEAK"`; they are not a blanket PV/load calculation. `DIVIDE(..., 0)` preserves the report's explicit zero-denominator convention, while the SQL gate separately proves the canonical totals. Nulls are not silently relabelled as zero in the warehouse.

## 4. Report layout

The enhanced PBIR report has two pages at 1280 × 720:

### Executive Dashboard

- Five slicers: Date, Site, Equipment type, Day period, and Tariff (the four required business slicers plus Date).
- Four KPI cards: Total Energy, Total Cost, Peak Demand, and Peak Tariff Cost Share.
- Ranked energy **and cost** by site; hourly energy by tariff; ranked equipment energy **and cost**; and a Site × Day Period matrix.
- The visuals bind to the star model and DAX measures, not to a copied web screenshot.

### Data Quality & Reconciliation

- Source rows, valid facts, quarantine, quality pass rate, CountDiff, and KwhDiff cards.
- Reconciliation table with batch/window/status and count/energy differences.
- Quarantine-by-reason chart, active meters, latest fact load (UTC), selected batch, and reconciliation status.
- A visible baseline note distinguishes SQL acceptance from an unexecuted Desktop refresh.

The layout follows [`../../docs/analysis/visual-presentation/DASHBOARD_WIREFRAME.md`](../../docs/analysis/visual-presentation/DASHBOARD_WIREFRAME.md), which has been synchronized to the implemented PBIP and current 10K baseline.

## 5. Acceptance gates

### 5.1 Static PBIP contract

From the repository root:

```bash
python3 data-platform/analytics/powerbi/validate_powerbi_project.py
```

This standard-library check parses 43 JSON documents and checks 10 model tables, six relationships, 19 measures, two pages, 31 visuals, visual-to-model references, `dw.*` source boundaries, parameters, batch filtering, and the registered Smart Energy theme resources. It is intentionally labelled **static**; it does not emulate the Power BI engine.

### 5.2 Official Microsoft JSON Schemas

The optional schema gate uses a separate checkout of [`microsoft/json-schemas`](https://github.com/microsoft/json-schemas), not vendored schema copies:

```bash
python3 -m pip install 'jsonschema==4.25.1'
python3 data-platform/analytics/powerbi/validate_powerbi_schemas.py \
  --schema-root /path/to/json-schemas
```

Executed result: **41 documents passed** (`PASS_OFFICIAL_JSON_SCHEMA`) against schema checkout `c712c5386262bf5074d7c249c50b50d6a370e023`, including the PBIP, PBIR, PBISM, report, both pages, all 31 visuals, and platform metadata. This validates JSON document contracts only; it does not execute TMDL or Power BI Desktop.

### 5.3 Canonical PostgreSQL acceptance

Run against a populated PostgreSQL instance using a local/read-only DSN:

```bash
POSTGRES_DSN='host=127.0.0.1 port=5432 dbname=postgres user=YOUR_USER password=YOUR_LOCAL_PASSWORD' \
  python3 data-platform/analytics/powerbi_acceptance_smoke.py
```

The gate has been executed locally for `DW-LOCAL-10K-20261203-A`. A Power BI import of the same snapshot must reproduce these display values before it can be called Desktop-verified:

| Check | Expected result |
|---|---:|
| Valid fact rows | 10,560 |
| Quarantine rows | 45 |
| Source rows | 10,605 |
| Total energy | 66,107.8070 kWh |
| Total cost | 167,075.49 EGP (rounded display) |
| Peak demand | 88.1781 kW (rounded display) |
| Peak-tariff energy share | 48.38% |
| Peak-tariff cost share | 62.21% |
| Quality pass rate | 99.58% |
| CountDiff / KwhDiff | 0 / 0.0000 |
| Reconciliation status | REVIEW_NEEDED (quarantine is nonzero) |
| Active meters in the batch | 10 (36 meters are registered in the dimension) |

Quarantine reasons are 20 duplicates, 12 negative kWh, 8 unknown entities, and 5 invalid timestamps. `REVIEW_NEEDED` is the correct governance outcome even though the mathematical reconciliation differences are zero.

## 6. Windows evidence handoff

After a real Desktop refresh:

1. Save the working `.pbix` for the academic submission. Binary `.pbix`/`.pbit` files are intentionally ignored by this repository; use the approved handoff/submission channel.
2. Capture actual screenshots of Model view, Executive Dashboard, and Data Quality & Reconciliation, including the report's real refresh time and batch.
3. Record the Desktop version, Import/DirectQuery mode, target host/database (without secrets), parameter values, refresh result, and any visual discrepancies.
4. Publish to Power BI Service only if required and only with an approved workspace/gateway. Record the real report URL and publication result.
5. Keep the SQL/web fallback labelled separately. Do not report Task 7 fully verified until the required Desktop evidence exists.
