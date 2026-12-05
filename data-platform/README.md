# Data Platform Subdirectories (`data-platform/`)

> **Status:** `POSTGRESQL DW + ETL + OLAP VERIFIED; POWER BI PBIP AUTHORED/STATIC-CHECKED; DESKTOP/SERVICE UNVERIFIED`
>
> Read [`./AGENTS.md`](./AGENTS.md) before adding files. The analytical boundary is PostgreSQL `dw.*`; operational tables remain in `op.*`.

- `database/` — Versioned PostgreSQL DDL and migrations V001–V008 for operational/analytical schemas, source lineage, measured-archive provenance, governance, and semantic views.
- `etl/` — Python batch ETL pipeline (Extract, Stage, Clean/Transform, Quality Gate, Load, Watermark, Reconciliation) with executable replay and lineage tests.
- `analytics/` — SQL OLAP queries (`ROLLUP`, `GROUPING SETS`, `Slice`, `Dice`, `Pivot`), `dw.vw_*` views, the Power BI integration guide, the editable `powerbi/SmartEnergy.pbip` project, and static/SQL acceptance gates. Power BI Desktop refresh/render, `.pbix`, screenshots, and Service publication remain unverified.
- `datasets/` — Deterministic synthetic energy dataset generators and labelled fixtures (`SYNTHETIC` provenance required); measured archives are separately attributed and replayed, never presented as live feeds.
