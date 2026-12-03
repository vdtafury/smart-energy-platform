# ADR-0004: Database Migration & Schema Versioning Strategy

- **Status:** `Accepted` (Ratified by Project Owner on `2026-12-02`; aligned to PostgreSQL 16 per `ADR-0003`)
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `ASE-17` (Evolution & Maintenance), `DATABASE_STANDARDS.md`, `REPRODUCIBLE_ENVIRONMENT.md`

---

## 1. Context

Legacy student implementations required manually opening SSMS and executing 4–6 ad-hoc `.sql` scripts in guessed orders across incompatible databases, with zero tracking of which scripts had already been applied.

## 2. Problem Statement

How should schema creation and evolution for both `op.*` and `dw.*` be versioned, automated, and verified across local machines and CI?

## 3. Considered Alternatives

### Option A — Flyway Versioned SQL Migrations (`V001__...sql`, `V002__...sql`) (Recommended Proposal)
- **Description:** Plain SQL migration files stored in `data-platform/database/migrations/` (or split clearly into `op/` and `dw/` migration folders with separate Flyway history tables: `op.flyway_schema_history` and `dw.flyway_schema_history`).
- **Pros:** Pure readable SQL (directly inspectable by Prof. Farouk as DDL evidence); deterministic checksum verification; idempotent execution; built-in Spring Boot and CLI support; prevents accidental out-of-order execution.
- **Cons / Risks:** SQL Server Flyway driver requires matching `flyway-sqlserver` dependency; migrations must be written carefully as forward-only.

### Option B — Custom Python / Shell SQL Runner Script
- **Description:** A Python script reading numbered `.sql` files and executing them sequentially.
- **Pros:** Zero Java dependency for `dw.*` migrations.
- **Cons / Risks:** Reinvents schema history tracking, checksum drift detection, and transactional locking.

### Option C — Hibernate `ddl-auto=update`
- **Description:** Let JPA auto-generate/mutate tables from Java entities.
- **Pros:** Fast initial prototyping.
- **Cons / Risks:** **Unacceptable** for a Data Warehouse + ASE project — destroys explicit DDL control, cannot manage `dw.*` Star Schema / views / stored procedures, and risks silent schema drift.

## 4. Proposed Decision

Adopt **Option A — Flyway Versioned Plain-SQL Migrations** with clean separation between `op.*` and `dw.*` migration scripts, and set Hibernate `ddl-auto=validate` in `backend/`.

## 5. Rationale

Combines professional reproducibility with 100% transparent, human-readable DDL files that directly serve as ASE Database Design and DW Star Schema deliverables.

## 6. Consequences

- **Positive:** One-command clean database rebuild from scratch on any machine or CI runner.
- **Trade-offs:** Never edit an already-applied migration once shared; always create a new versioned file.
- **Required Follow-Up:** Confirm database engine (`ADR-0003`) before writing `V001__...sql`.
