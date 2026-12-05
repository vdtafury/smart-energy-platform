# Smart Energy Power BI Project — Assignment 2 / Task 7

> **Status:** `PBIP AUTHORED + STATIC CONTRACT CHECKED / DESKTOP OPEN, REFRESH & RENDER UNVERIFIED`
>
> This is an editable **Power BI Project (PBIP)** source tree, not a fabricated `.pbix`. It is intended to be opened and finalized on Windows with Power BI Desktop. No Power BI Service publication, Desktop screenshot, refresh timestamp, or rendered visual result is claimed here.

## What is included

- `SmartEnergy.pbip` — the project entry point.
- `SmartEnergy.Report/` — enhanced PBIR report source with **Executive Dashboard** and **Data Quality & Reconciliation** pages, a shared theme resource, and 31 visual containers, including energy **and cost** by site/equipment.
- `SmartEnergy.SemanticModel/` — TMDL model source with nine PostgreSQL-backed tables plus a calculated `Measures` table.
- Six explicit many-to-one, single-direction relationships from the fact to the six conformed dimensions, plus a `Date Drilldown` Year → Quarter → Month → Day hierarchy.
- 19 DAX measures for energy, cost, demand, tariff exposure, coverage, and reconciliation.
- PostgreSQL Import partitions over **`dw.*` only**; the fact, reconciliation, and quarantine partitions filter by the `DwBatchId` parameter.
- `PgServer`, `PgDatabase`, and `DwBatchId` text parameters. No database password, user secret, token, or local Desktop settings are committed.
- `SmartEnergyTheme.json` — standalone theme copy; the same Smart Energy custom theme is registered and applied by `SmartEnergy.Report/definition/report.json`.
- `validate_powerbi_project.py` — standard-library static contract and report/model cross-reference gate.
- `validate_powerbi_schemas.py` — optional Microsoft JSON Schema gate using a separate `microsoft/json-schemas` checkout and `jsonschema`.
- `../powerbi_acceptance_smoke.py` — executable PostgreSQL acceptance gate for the canonical batch.

The report deliberately uses the star tables and DAX rather than pretending that the SQL-backed web dashboard is a Power BI render. The six `dw.vw_*` views remain useful SQL acceptance/oral-defense evidence and are not duplicated as a second, disconnected model.

## Local static check

From the repository root:

```bash
python3 data-platform/analytics/powerbi/validate_powerbi_project.py
```

The check parses the project JSON, verifies the report-to-model path, table and measure inventory, all six relationship directions/cardinalities, DAX core expressions, `dw.*` PostgreSQL partitions, batch filtering, unresolved visual field references, page/visual bounds, and theme resources. A passing result is **not** a Power BI Desktop compatibility, refresh, or rendering result.

For the additional official document-schema gate, clone [`microsoft/json-schemas`](https://github.com/microsoft/json-schemas) outside this repository and run:

```bash
python3 -m pip install 'jsonschema==4.25.1'
python3 data-platform/analytics/powerbi/validate_powerbi_schemas.py \
  --schema-root /path/to/json-schemas
```

The executed check validated 41 PBIP/report/model/platform documents against Microsoft's published schemas at checkout `c712c5386262bf5074d7c249c50b50d6a370e023`. It still does not execute Power BI Desktop or validate the TMDL through the Power BI engine.

## SQL acceptance check

The local canonical batch is `DW-LOCAL-10K-20261203-A`. With PostgreSQL running and a read-only or local development connection supplied through `POSTGRES_DSN`:

```bash
python3 -m pip install 'psycopg[binary]'
POSTGRES_DSN='host=127.0.0.1 port=5432 dbname=postgres user=YOUR_USER password=YOUR_LOCAL_PASSWORD' \
  python3 data-platform/analytics/powerbi_acceptance_smoke.py
```

For this batch, the SQL gate expects: **10,605 source rows = 10,560 facts + 45 quarantine**, **66,107.8070 kWh**, **167,075.49 EGP** (display rounding), **88.1781 kW** peak demand, **48.38%** peak-tariff energy share, **62.21%** peak-tariff cost share, **99.58%** quality pass rate, **CountDiff 0**, and **KwhDiff 0.0000**. There are 36 registered meters but **10 active meters with facts in this batch**. Reconciliation status is **`REVIEW_NEEDED`**, not `MATCHED`, because quarantine is nonzero.

## Windows / Power BI Desktop finalization

1. Install a Power BI Desktop version that supports PBIP, enhanced PBIR, and TMDL, and any required PostgreSQL connector/provider. Clone or copy the repository to Windows.
2. Open `data-platform/analytics/powerbi/SmartEnergy.pbip` in Power BI Desktop. Do not rename the report/model folders before opening.
3. In **Transform data → Manage parameters**, set `PgServer`, `PgDatabase`, and `DwBatchId` to the actual target. The defaults are local-development values, not a hosted connection claim.
4. In **Data source settings**, provide a separately provisioned read-only PostgreSQL role with `SELECT` on the required `dw.*` objects. Never save its password in Git. Confirm Import mode and refresh the model.
5. Inspect **Model view**: confirm the six `1:*` relationships, single-direction filters, and the expected fact grain. Resolve any Desktop-version schema or connector diagnostics rather than treating static validation as a pass.
6. Check both report pages and slicer interactions. Compare the unfiltered executive KPIs and Data Quality cards with the SQL acceptance output; retain the actual Desktop refresh timestamp and any errors.
7. Save the working report as a `.pbix` for the academic handoff, and capture real screenshots of Model view, Executive Dashboard, and Data Quality & Reconciliation. The repository ignores binary `.pbix`/`.pbit` exports by default; transfer the final file through the approved submission channel.
8. Publish to Power BI Service only if the assignment or instructor requires it, using the approved workspace and gateway/network configuration. Record the actual workspace/report link and publication result; never invent one.

## Evidence boundary

| Evidence | Current state |
| :--- | :--- |
| PBIP/PBIR/TMDL source authored | Present in this directory |
| Static JSON/model/report contract | Executed locally by `validate_powerbi_project.py` |
| Microsoft JSON Schema documents | 41 documents passed via `validate_powerbi_schemas.py` and the pinned external schema checkout |
| Canonical PostgreSQL reconciliation | Executed by `powerbi_acceptance_smoke.py` for the canonical batch |
| Power BI Desktop open / model load / refresh | **Not executed in this Linux environment** |
| Power BI rendered screenshots / saved `.pbix` | **Not produced or claimed** |
| Power BI Service publication | **Not executed or claimed** |
| SQL-backed web dashboard | Separate executed-snapshot fallback; not a Power BI substitute |
