# Data Platform Subdirectories (`data-platform/`)

> **Status:** `PLANNED — FOUNDATION SCAFFOLD ONLY`  
> Read [`./AGENTS.md`](./AGENTS.md) before adding files.

- `database/` — Versioned SQL Server DDL & migrations (`op.*` and `dw.*`). Pending `ADR-0003` & `ADR-0004`.
- `etl/` — Python batch ETL pipeline (Extract, Stage, Clean/Transform, Quality Gate, Load, Watermark, Reconciliation). Pending `ADR-0005`.
- `analytics/` — SQL OLAP queries (`ROLLUP`, `GROUPING SETS`, `Slice`, `Dice`, `Pivot`), `dw.vw_*` views, and Power BI model documentation.
- `datasets/` — Deterministic synthetic energy dataset generators & labeled fixtures (`SYNTHETIC` provenance required).
