# ADR-0005: Python Batch ETL with Set-Based SQL Governance and Quarantine

- **Status:** `Accepted` (Ratified by Project Owner on `2026-12-02`; aligned to PostgreSQL 16 per `ADR-0003`)
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `DW-05` (ETL), `DW-06` (Data Quality), `DW-11` (Metadata/Lineage), `OQ-08`, `OQ-09`

---

## 1. Context

- The DW curriculum (`Lecture#0` pp. 3–6, 10–12; `Assignment (2)` p. 4 — 20 marks for ETL) emphasizes Extract, Transform (cleaning, deduplication, standardization, derived metrics), Load, and data quality governance.
- Legacy student ETL (`Smart-Energy-Data-Pipeline/python-etl/`) extracted the full table with no watermark, deleted the entire staging table globally, loaded rows one by one, dropped duplicates silently, and exported invalid rows to an untracked CSV file instead of `dw.Quarantine`.

## 2. Problem Statement

What ETL architecture should move data from `op.*` (and optional synthetic raw CSV feeds) into `dw.*` reliably, reproducibly, and with provable data quality?

## 3. Considered Alternatives

### Option A — Modular Python 3.11+ Batch ETL + Set-Based SQL Load/Governance (Recommended Proposal)
- **Description:** Python orchestrates Watermark read (`dw.EtlWatermarks`) → Extract from read-only `op.vw_EtlEnergyReadingsExtract` (plus optional raw CSV feed) → Pure Pandas/Python transformation & quality classification (`valid` vs. `quarantine` with reason codes) → Batch-scoped load into `dw.StgEnergyReadings` & `dw.Quarantine` → Set-based SQL dimension upsert & idempotent fact merge (`dw.FactEnergyConsumption`) → `dw.sp_UpdateWatermark` + `dw.sp_RunReconciliation`.
- **Pros:** Pure Python transforms are instantly unit-testable with `pytest` (including EP/BVA tests); set-based SQL avoids slow row-by-row inserts; zero silent drops; clear audit trail in `dw.ReconciliationRuns`; lightweight on 16 GB M1 Pro.
- **Cons / Risks:** Requires pinned Python environment (`venv`) and SQL Server ODBC driver (or JDBC/pymssql/psycopg depending on `ADR-0003`) on macOS.

### Option B — Real-Time Streaming (Kafka / Spark Streaming)
- **Description:** Stream every reading through Kafka into an active warehouse.
- **Pros:** Sub-second analytical freshness.
- **Cons / Risks:** Massive RAM and infrastructure overhead on 16 GB laptop; not required by DW or ASE syllabi; violates curriculum-aligned simplicity.

### Option C — GUI ETL Tools (Talend Open Studio / Pentaho / SSIS)
- **Description:** Build visual drag-and-drop ETL jobs.
- **Pros:** Mentioned as optional tools in `Assignment (2)` p. 2.
- **Cons / Risks:** Poor Git diffability, difficult automated CI/PyTest verification, and heavy/Windows-centric setup (especially SSIS on macOS).

## 4. Proposed Decision

Adopt **Option A — Modular Python Batch ETL with Set-Based SQL Load, `dw.Quarantine`, `dw.EtlWatermarks`, and `dw.ReconciliationRuns`**.

## 5. Rationale

Delivers textbook ETL transparency (every stage isolated and inspectable), automated PyTest regression coverage, zero silent data loss, and crisp reconciliation evidence for Prof. Farouk's evaluation.

## 6. Consequences

- **Positive:** Repeatable, idempotent, auditable ETL that runs locally in seconds and tests cleanly in CI.
- **Trade-offs:** Batch latency (data fresh as of last ETL run — which itself is a textbook OLTP-vs-OLAP teaching point from `Lecture#1-DWIntroduction.pdf`).
- **Required Follow-Up:** Finalize duplicate/quarantine rules (`OQ-08`), timestamp precision (`OQ-07`), and DB driver (`ADR-0003`).
