# AGENTS.md — Data Platform Scope (`data-platform/`)

> Inherits all rules from [`../AGENTS.md`](../AGENTS.md). Follow these data-engineering and database-specific rules inside `data-platform/`.

---

## 1. Subsystem Ownership

`data-platform/` owns all database schemas, migrations, ETL pipelines, data quality controls, synthetic datasets, OLAP SQL, and BI metadata across four subdirectories:
- `database/` — Versioned DDL/migrations for `op.*` (operational schema contract) and `dw.*` (Star Schema, Staging, Quarantine, Watermarks, Reconciliation).
- `etl/` — Reproducible batch ETL pipeline (Extract → Stage → Clean/Normalize → Quality Gate → Surrogate Key Lookup → Idempotent Fact Load → Watermark & Reconciliation).
- `analytics/` — OLAP SQL scripts (`ROLLUP`, `GROUPING SETS`, `Slice`, `Dice`, `Pivot`), semantic SQL Views (`dw.vw_*`), and Power BI integration specifications.
- `datasets/` — Deterministic synthetic dataset generators and versioned test fixtures (always explicitly labeled `SYNTHETIC`).

## 2. Hard Data Engineering Guardrails

- **Read-Only Access to `op.*`:** ETL processes MUST ONLY read from `op.*` via approved read contracts/views; ETL MUST NEVER mutate operational business tables.
- **No Silent Data Loss:** Every invalid, negative, malformed, or out-of-contract row MUST be routed to `dw.Quarantine` with a structured reason code and accounted for in `dw.ReconciliationRuns` (`Source = Loaded + Quarantined`).
- **Explicit Grain Before DDL:** Never implement `dw.FactEnergyConsumption` without an approved Fact Grain statement (`OQ-05`) and accepted `ADR-0003`.
- **UTC Timestamps Only:** Normalize all timestamps to UTC before deriving `DateKey` (`YYYYMMDD`) and `TimeKey` (`HHMM` / `HHMMSS`). Never rely on naive local timestamps.
- **Idempotent Reruns:** Rerunning the same ETL batch MUST produce zero duplicate facts and preserve reconciliation accuracy.

## 3. Prerequisite ADRs Before Implementation

- `ADR-0003` (SQL Server & `op.*` / `dw.*` schema separation)
- `ADR-0004` (Database migration tooling & versioning)
- `ADR-0005` (Python batch ETL & data quality control plane)

## 4. Mandatory References

- [`../docs/standards/DATABASE_STANDARDS.md`](../docs/standards/DATABASE_STANDARDS.md)
- [`../docs/standards/CODING_STANDARDS.md`](../docs/standards/CODING_STANDARDS.md) (Python & T-SQL sections)
- [`../docs/data/DATA_GOVERNANCE.md`](../docs/data/DATA_GOVERNANCE.md)
- [`../docs/architecture/INTEGRATION_CONTRACTS.md`](../docs/architecture/INTEGRATION_CONTRACTS.md)
