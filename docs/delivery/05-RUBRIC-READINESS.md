# Assessment Readiness — Suggested Project Components

> **Rubric addressed:** Requirements Analysis 10% · DW Design 20% · ETL & Data Cleaning 15% · Database Implementation 15% · SQL/OLAP 15% · BI Dashboard 10% · Final Report 10% · Presentation & Discussion 5%.
>
> **Audited:** 2026-12-05 against the repository at `main`, with the canonical batch `DW-LOCAL-10K-20261203-A` loaded in PostgreSQL 16.

## 1. Verdict per component

| # | Component | Weight | What already exists | Verdict |
|---|---|---|---|---|
| 1 | Requirements analysis | 10% | Stakeholder register, 2 business + 3 stakeholder requirement sets, 7 functional requirements with acceptance criteria, 7 measurable quality requirements, assumptions, open questions — `docs/requirements/REQUIREMENTS_BASELINE.md`, `TRACEABILITY_MATRIX.md`, `docs/analysis/DATA_WAREHOUSE_REQUIREMENTS.md` | **Ready** (baseline is still marked DRAFT pending stakeholder sign-off; the report states this) |
| 2 | DW design | 20% | Grain statement, star schema diagram (SVG in the report, Mermaid in `docs/architecture/diagrams/SYSTEM_DIAGRAMS.md` §6), 6 dimensions, fact table with additive/semi-additive split, surrogate + business keys, composite grain constraint, star-vs-snowflake decision, source-to-target mapping, 86-column data dictionary generated from the live schema | **Ready** — was the weakest paper trail; now argued end to end in report §2–§4 |
| 3 | ETL & data cleaning | 15% | `data-platform/etl/pipeline.py` + `transform.py`, five-rule validation ladder, quarantine with raw values, reconciliation record, watermarks, 44 tests, four CI jobs | **Ready** |
| 4 | Database implementation | 15% | 8 Flyway-style migrations, 23 tables (12 `op` + 11 `dw`), 7 views, 27 indexes on `dw`, constraints that encode the grain | **Ready** |
| 5 | SQL / OLAP | 15% | `data-platform/analytics/olap_queries.sql` — 7 executed queries covering ROLLUP, drill-down, slice, dice, GROUPING SETS and a pivot view | **Ready** |
| 6 | BI dashboard | 10% | PBIP project: 9 tables, 6 relationships, 19 DAX measures, 2 report pages, 31 visuals; static contract validator **passes**; PostgreSQL acceptance gate **passes**; the platform ships an executed SQL-backed BI page as browser evidence | **Ready with one open step** — Power BI Desktop has never opened/refreshed the project. The report says so in three places and gives the five-minute path to close it (§8.4) |
| 7 | Final report | 10% | **Was missing.** Now: `docs/delivery/06-FINAL-REPORT.pdf` — 33 pages, 11 sections + 3 appendices, every figure tied to its batch, limits stated | **Ready** |
| 8 | Presentation & discussion | 5% | 21-route presentation site with per-track decks, `docs/delivery/03-PRESENTATION-SCRIPT.md`, the 44-page Arabic page-by-page guide `04-AR-GUIDE-FULL.pdf`, and a one-minute answer plus likely questions in report §11.1 | **Ready** |

## 2. Gaps closed in this change

1. **Final report** — the 10% item had no artefact at all. It now exists as a rendered PDF with its editable source (`docs/delivery/final-report/report.html` + `style.css`).
2. **DW design argument** — the 20% item previously lived in migrations and a Mermaid diagram. The report states the grain, justifies each dimension, records star-vs-snowflake as a decision, maps source to target, and prints a data dictionary generated from `information_schema` so it cannot drift.
3. **BI evidence** — the report pairs the static validator output with the PostgreSQL acceptance gate JSON and labels the Desktop boundary explicitly, instead of leaving "unverified" implicit.

## 3. Known corrections made while writing the report

- Table counts were stated as 13; the live database has **23** (12 `op` + 11 `dw`) and **7** views (6 `dw` + 1 `op`). Corrected in §6, §9 and Appendix A.
- An earlier draft claimed refrigeration was the "largest consumer category" while machinery totalled more; reworded to distinguish a single asset (25.75%) from a category total (34.35%).

## 4. The one remaining gap, and its cost

| Gap | Impact | Effort |
|---|---|---|
| Power BI Desktop refresh + screenshots | Turns "structurally valid" into "rendered". Worth the 15 marks in Assignment 2's own rubric (Power BI = 15) if the Smart Energy domain is accepted. | ~5 minutes on a Windows machine: open `SmartEnergy.pbip`, set `PgServer`/`PgDatabase`/`DwBatchId`, refresh, screenshot both pages into `docs/delivery/powerbi-evidence/`. **On a Mac: `docs/delivery/08-POWERBI-ON-MAC.md` — one Windows session (or a cloud VM) publishes it once; after that the Mac views and edits it in the browser.** |

Everything else on the earlier open list — public deployment, live utility meters, SCD Type 2 population, snowflake implementation, predictive model, human UAT — is scoped as future work in report §10 and is not required by this rubric.

## 5. Where to look during the discussion

| If asked about… | Open |
|---|---|
| the model | report §4.2 (star diagram), §4.8 (data dictionary), `data-platform/database/migrations/V002` |
| the cleaning | report §5.2 (rule ladder with rejection counts), `dw.quarantine` |
| the proof | report §5.4 (`reconciliation_runs`), §9 (verification ledger) |
| the analysis | report §7 (seven executed queries with results) |
| the BI | report §8 (model, measures, validator output, gap statement) |
| the demo | `docs/delivery/01-FAST-DEPLOY.md`, `02-DATABASE-DEMO.md`, `03-PRESENTATION-SCRIPT.md` |
