# Data Governance & Data Quality Foundation

> **Academic Basis:** `Lecture#0-Data Warehouse-Introduction.pdf` (Week 12: Metadata, Data Quality, Governance & Security, p. 6); `Assignment (2) DataWare house.pdf` (Task 4 ETL & Cleaning, p. 4); `DW.pdf` (Lesson 6–8 Metadata & Lineage).

---

## 1. Data Ownership Matrix

| Data Asset | System of Record (Write Owner) | Authorized Readers | Schema |
| :--- | :--- | :--- | :--- |
| Sites, Equipment, Meters, Users, Access Maps | Operational Backend (`backend/`) | Backend (`op.*`), ETL (read-only contract view) | `op.*` |
| Raw Operational Readings & Alerts | Operational Backend (`backend/`) | Backend (`op.*`), ETL (read-only contract view) | `op.*` |
| Staging Records, Quarantine, Watermarks, Reconciliation | Batch ETL Pipeline (`data-platform/etl/`) | ETL, Governance Audit Views | `dw.*` |
| Conformed Dimensions & Fact Energy Consumption | Batch ETL Pipeline (`data-platform/etl/`) | OLAP SQL, Power BI, Fallback Analytical View | `dw.*` |
| Synthetic Demo Datasets | Data Platform (`data-platform/datasets/`) | Dev/Test/Demo harnesses (explicitly tagged `SYNTHETIC`) | Filesystem |

---

## 2. Data Classification & Security Handling

- **Confidential / Restricted:** User credentials (`op.AppUser.PasswordHash` — BCrypt only; NEVER extracted into `dw.*`), access-control tables (`op.UserSiteAccess`), and `.env` secrets.
- **Internal Operational:** Site/equipment metadata, meter readings, alerts, and notification logs (protected via RBAC + site isolation in `op.*`).
- **Analytical / Aggregated:** Historical consumption facts and conformed dimensions in `dw.*` (read-only via `dw.vw_*` views; zero PII or credentials stored in the Data Warehouse).

---

## 3. Six Data Quality Dimensions & Concrete Rules

| Quality Dimension | Definition in Smart Energy | Enforcement Point |
| :--- | :--- | :--- |
| **Validity** | Numeric measures `>= 0`; valid ISO-8601 UTC timestamp; valid enum values. | Operational API (`400 Bad Request`) + ETL Quality Gate (`dw.Quarantine`). |
| **Uniqueness** | Exactly one accepted reading per `(MeterId, ReadingTimestampUtc)`. | Operational DB `UQ_EnergyReadings_Meter_Timestamp` + ETL duplicate detection (`DUPLICATE_READING`). |
| **Completeness** | Required identifiers (`SiteId`, `EquipmentId`, `MeterId`, `ReadingTimestampUtc`, `EnergyKwh`) non-null; zero silent row drops. | Mandatory NOT NULL constraints + `dw.ReconciliationRuns` (`CountDiff = 0`). |
| **Consistency** | Unified units (`kWh`, `W`, `V`, `A`), unified `BIGINT` keys, UTC timestamps everywhere. | `INTEGRATION_CONTRACTS.md` + ETL normalization rules. |
| **Referential Integrity** | Every fact row resolves to valid surrogate keys in all conformed dimensions. | SQL Server `FOREIGN KEY` constraints + quarantine code `UNKNOWN_ENTITY`. |
| **Timeliness / Lineage** | Every fact row traces back to `SourceReadingId`, `BatchId`, and `LoadedAtUtc`. | `dw.EtlWatermarks` + `dw.FactEnergyConsumption` audit columns. |

---

## 4. Quarantine, Duplicate Handling & Reconciliation Policy

1. **Zero Silent Drops:** Legacy student ETL dropped duplicates silently in Pandas and exported bad rows to a local CSV. In `smart-energy-platform/`, **every** rejected or duplicate batch row MUST be persisted in `dw.Quarantine` with `BatchId`, `SourceSystem`, raw values, `RejectionReasonCode`, and `RejectionDetails`.
2. **Standardized Rejection Reason Codes:**
   - `NEGATIVE_MEASURE` / `NEGATIVE_KWH`
   - `NULL_REQUIRED_FIELD`
   - `INVALID_TIMESTAMP`
   - `DUPLICATE_READING`
   - `UNKNOWN_ENTITY` (missing Meter/Equipment/Site mapping)
3. **Mandatory Batch Reconciliation (`dw.sp_RunReconciliation`):**
   - After every batch load, compare `SourceRecordCount` against `TargetFactCount + QuarantineCount` and compare valid `SourceTotalKwh` against `TargetTotalKwh`.
   - Record result in `dw.ReconciliationRuns`:
     - `MATCHED`: `CountDiff = 0`, `QuarantineCount = 0`, `ABS(KwhDiff) < 0.01`.
     - `REVIEW_NEEDED`: `CountDiff = 0`, `QuarantineCount > 0` (all bad rows properly isolated, zero unaccounted loss).
     - `MISMATCH`: Any unaccounted count or kWh discrepancy (blocks analytical sign-off and triggers investigation).

---

## 5. Data Retention & Purging Considerations (DW Lecture 7)

- **Operational (`op.*`):** Retains current/recent operational readings and active/resolved alert history for fast OLTP response.
- **Analytical (`dw.*`):** Retains append-only historical facts (non-volatile, time-variant) for multi-period trend analysis.
- **Staging (`dw.StgEnergyReadings`):** Scoped by `BatchId` (never blindly wiped globally mid-run) and archived/purged only after reconciliation completes.
- **Auditability:** Every metric displayed on Power BI or SQL reports must trace via `dw.vw_*` → `dw.FactEnergyConsumption` → `BatchId` → `op.EnergyReadings` / source fixture.
