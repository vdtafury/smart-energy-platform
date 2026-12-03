# Integration Contracts (Contract-First Boundary)

> **Purpose:** Define the authoritative, versioned contracts between the **Operational System (ASE — `backend/` & `op.*`)** and the **Analytical Platform (DW — `data-platform/` & `dw.*`)** so independently developed modules never become incompatible (resolving every schema/type/unit mismatch found in legacy student archives).  
> **Contract Status:** `DRAFT / PROPOSED v0.1` — Final column/measure bindings lock upon approval of `OQ-05`, `OQ-06`, `OQ-07`, `OQ-08`, and `ADR-0003`.

---

## 1. Shared Domain Vocabulary & Canonical Types

Every module (Java, Python, T-SQL, OpenAPI, Power BI) MUST use these unified identifiers, types, units, and timezone rules:

| Canonical Field | SQL Server (`op.*` / `dw.*`) | Java (`backend/`) | Python (`etl/`) | Unit / Format |
| :--- | :--- | :--- | :--- | :--- |
| `SiteId` / `SourceSiteId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `EquipmentId` / `SourceEquipmentId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `MeterId` / `SourceMeterId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `ReadingId` / `SourceReadingId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `ReadingTimestampUtc` | `DATETIME2(3)` | `java.time.Instant` | `datetime64[ms, UTC]` | ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`) |
| `EnergyConsumedKwh` (`energyKwh`) | `DECIMAL(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Kilowatt-hours (`kWh`), `>= 0` |
| `PowerW` (`powerW`) | `DECIMAL(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Watts (`W`), `>= 0` (converted to `kW` = `powerW / 1000` in analytics if needed) |
| `VoltageV` (`voltageV`) | `DECIMAL(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Volts (`V`), `>= 0` |
| `CurrentA` (`currentA`) | `DECIMAL(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Amperes (`A`), `>= 0` |

> **Explicit Legacy Bug Prevented:** Legacy Track 1 used `ConsumptionKWh`, Track 2 used `energy_kwh` and `power_w`, and Track 3 used `EnergyConsumedKwh` with `VARCHAR(50)` IDs. This contract unifies all identifiers as `BIGINT` and standardizes `EnergyConsumedKwh` in `dw.FactEnergyConsumption` (and `energyKwh` in JSON).

---

## 2. Contract A — Operational Reading Ingestion API (`POST /api/v1/readings`)

- **Request JSON (Canonical Candidate):**
  ```json
  {
    "meterId": 101,
    "readingTimestampUtc": "2026-12-01T01:00:00Z",
    "voltageV": 226.0500,
    "currentA": 8.1900,
    "powerW": 1851.3500,
    "energyKwh": 0.9257
  }
  ```
- **Natural Idempotency Key:** `(meterId, readingTimestampUtc)` enforced by database constraint `UQ_EnergyReadings_Meter_Timestamp`.
- **Validation Rules:** All numeric measurements required and `>= 0`; `meterId` must reference an active `op.Meters` record; `readingTimestampUtc` must include explicit UTC offset (`Z` or `+00:00`).
- **Response Semantics:**
  - First valid submission → `201 Created` (persisted in `op.EnergyReadings`, evaluated by `RuleEngineService`).
  - Exact duplicate retry → Deterministic idempotent response (`200 OK` with `"status": "DUPLICATE_IGNORED"` — pending confirmation in `OQ-08`), zero duplicate writes.
  - Validation violation → `400 Bad Request` with RFC 7807 `fieldErrors` envelope (`API_STANDARDS.md`).

---

## 3. Contract B — Operational-to-Warehouse Extract Boundary (`op.* → dw.*`)

- **Read-Only Extract View (Proposed):** `backend/` / migrations expose a stable read-only contract view `op.vw_EtlEnergyReadingsExtract` joining `op.EnergyReadings` + `op.Meters` + `op.Equipment` + `op.Sites` so the ETL never breaks when internal operational columns evolve.
- **Watermark Cursor Column:** Monotonic `(CreatedAtUtc, ReadingId)` or `ReadingTimestampUtc` (exact late-arriving data rule finalized in `OQ-07`), tracked in `dw.EtlWatermarks`.
- **Source-to-Target Mapping Summary (Candidate — Pending Grain Approval `OQ-05`):**

| Source (`op.vw_EtlEnergyReadingsExtract` / Raw CSV) | Staging (`dw.StgEnergyReadings`) | Warehouse Target (`dw.*`) | Transformation / Quality Rule |
| :--- | :--- | :--- | :--- |
| `ReadingId` | `SourceReadingId` | `dw.FactEnergyConsumption.SourceReadingId` | Unique natural lineage key (guarantees idempotent fact load). |
| `SiteId`, `EquipmentId`, `MeterId` | `SourceSiteId`, `SourceEquipmentId`, `SourceMeterId` | `SiteKey`, `EquipmentKey`, `MeterKey` | Lookup surrogate keys in `dw.DimSite`, `dw.DimEquipment`, `dw.DimMeter`; quarantine if unknown (`UNKNOWN_ENTITY`). |
| `ReadingTimestampUtc` | `ReadingTimestampUtc` | `DateKey` (`YYYYMMDD`), `TimeKey` (`HHMM` / `HHMMSS`) | Parse & normalize strictly to UTC; quarantine unparseable timestamps (`INVALID_TIMESTAMP`). |
| `EnergyKwh`, `PowerW`, `VoltageV`, `CurrentA` | Same (`DECIMAL(18,4)`) | `EnergyConsumedKwh`, `PowerW`, `VoltageV`, `CurrentA` | Reject negative/null values to `dw.Quarantine` (`NEGATIVE_KWH` / `NULL_MEASURE`). |
| Duplicate `(MeterId, ReadingTimestampUtc)` in batch | Flagged in staging | First valid kept; duplicate recorded in `dw.Quarantine` (`DUPLICATE_READING`) | Never silently drop duplicates without reconciliation accounting! |

---

## 4. Contract C — Warehouse-to-BI Presentation Views (`dw.vw_*`)

Power BI and the optional macOS fallback charts MUST bind **only** to stable semantic views (`dw.vw_EnergyKpiSummary`, `dw.vw_ConsumptionBySite`, `dw.vw_ConsumptionByEquipment`, `dw.vw_HourlyLoadProfile`, `dw.vw_SitePeriodPivot`, `dw.vw_EtlGovernanceStatus`) so internal Star Schema indexing or partitioning changes never break reports.

---

## 5. Schema Evolution & Backward Compatibility Policy

1. **Additive Changes Preferred:** Adding nullable columns or new analytical views is backward-compatible and requires updating this document alongside the migration.
2. **Breaking Changes Controlled:** Renaming/removing fields, changing units, or altering Fact Grain requires a new ADR, coordinated updates across `backend/`, `data-platform/`, and `tests/`, and full regression execution before merge.
