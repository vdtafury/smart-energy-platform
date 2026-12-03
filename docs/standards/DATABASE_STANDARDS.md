# Database Standards

> **Purpose:** Standardize schema organization, naming, types, constraints, timestamps, indexing, migrations, and ownership across SQL Server (`op.*` and `dw.*`).

---

## 1. Schema & Ownership Boundaries

- **Single Database Engine (Proposed in `ADR-0003`):** Microsoft SQL Server with strict schema isolation:
  - `op` schema — Owned exclusively by `backend/` for writes; read-only for `data-platform/etl/`.
  - `dw` schema — Owned exclusively by `data-platform/etl/` and migrations for writes; read-only for BI/OLAP consumers.
- **No `dbo.` Pollution:** All application and warehouse tables MUST live explicitly under `op.` or `dw.` (never default `dbo.`).

---

## 2. Unified Identifier & Data Type Standards

Resolves the legacy conflicts observed across student archives (`BIGINT` vs. `VARCHAR(50)`, `DATETIME2` vs. naive timestamps):

| Concept | Canonical SQL Server Type | Notes |
| :--- | :--- | :--- |
| Operational Primary Keys (`SiteId`, `EquipmentId`, `MeterId`, `ReadingId`, `AlertId`, `UserId`) | `BIGINT IDENTITY(1,1)` | Uniform across `op.*`, `dw.Dim*` natural-key columns (`SourceSiteId`, `SourceMeterId`, etc.), and `dw.Quarantine` (raw invalid string preserved alongside if unparseable). |
| Warehouse Surrogate Keys (`SiteKey`, `EquipmentKey`, `MeterKey`, `TariffKey`) | `INT IDENTITY(1,1)` | Surrogate integer keys isolate DW from operational key churn. |
| Smart Date & Time Keys (`DateKey`, `TimeKey`) | `INT` (`YYYYMMDD` / `HHMM` or `HHMMSS`) | Exact precision finalized once `OQ-07` is approved. |
| Energy & Power Measures (`EnergyKwh`, `PowerW`, `VoltageV`, `CurrentA`) | `DECIMAL(18, 4)` | Exact fixed-point arithmetic; never `FLOAT`/`REAL`. |
| Monetary Measures (`RatePerKwh`, `CostAmount`) | `DECIMAL(18, 4)` + `CHAR(3)` currency code | Conditional on `OQ-06` (Tariff scope). |
| Timestamps (`ReadingTimestampUtc`, `CreatedAtUtc`, `LoadedAtUtc`) | `DATETIME2(3)` stored strictly in **UTC** | Explicit `Utc` suffix mandatory on all timestamp columns. |
| Text Labels & Codes | `NVARCHAR(...)` for names/descriptions; `VARCHAR(...)` for ASCII codes/enums | Explicit lengths; avoid `NVARCHAR(MAX)` for indexed columns. |

---

## 3. Referential Integrity, Constraints & Auditability

- Every table MUST have a named `PRIMARY KEY`.
- Every relationship MUST enforce a named `FOREIGN KEY` constraint (including Star Schema `Fact → Dim` FKs).
- Enforce domain invariants in the database as well as application code:
  - `UQ_EnergyReadings_Meter_Timestamp` on `op.EnergyReadings(MeterId, ReadingTimestampUtc)` for concurrency-safe idempotency.
  - `CK_*` constraints for non-negative measurements (`>= 0`) and valid status/severity/role enumerations.
- Every operational entity MUST include `CreatedAtUtc` and `UpdatedAtUtc` audit columns; warehouse fact rows MUST include `BatchId` and `LoadedAtUtc` for full lineage.

---

## 4. Indexing Strategy

- Do not blindly index every column. Every non-PK index MUST document the query pattern it serves:
  - Operational: `IX_EnergyReadings_Timestamp` (incremental ETL watermark scan) and `UQ_EnergyReadings_Meter_Timestamp` (idempotency lookup).
  - Warehouse: Covering composite index on `dw.FactEnergyConsumption(DateKey, SiteKey) INCLUDE (EnergyConsumedKwh, ...)` plus FK indexes justified by OLAP queries.

---

## 5. Migrations & Versioning Policy

- All schema changes MUST be applied via forward-only, numbered, version-controlled migration scripts (tooling decided in `ADR-0004`, e.g., Flyway or versioned SQL runner).
- Never manually edit tables in SSMS/Azure Data Studio without committing the corresponding migration script.
- Never modify an already-applied migration script; add a new numbered migration instead.
