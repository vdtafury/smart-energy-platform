# Integration Contracts (Contract-First Boundary)

> **Purpose:** Define the authoritative, versioned contracts between the **Operational System (ASE — `backend/` & `op.*`)** and the **Analytical Platform (DW — `data-platform/` & `dw.*`)** so independently developed modules never become incompatible (resolving every schema/type/unit mismatch found in legacy student archives).  
> **Contract Status:** `IMPLEMENTED v1.0 — V001–V008 / ADR-0003–0006 / ADR-0011` — PostgreSQL bindings, UTC/idempotency behavior, lineage and semantic views are implemented and exercised by CI. Formal SRS sign-off remains separate; any breaking evolution still requires ADR review and regression execution.

---

## 1. Shared Domain Vocabulary & Canonical Types

Every module (Java, Python, PostgreSQL SQL, OpenAPI, Power BI) MUST use these unified identifiers, types, units, and timezone rules:

| Canonical Field | PostgreSQL (`op.*` / `dw.*`) | Java (`backend/`) | Python (`etl/`) | Unit / Format |
| :--- | :--- | :--- | :--- | :--- |
| `SiteId` / `SourceSiteId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `EquipmentId` / `SourceEquipmentId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `MeterId` / `SourceMeterId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `ReadingId` / `SourceReadingId` | `BIGINT` | `Long` | `int` (`int64`) | Positive integer (`> 0`) |
| `ReadingTimestampUtc` / `reading_timestamp_utc` | `TIMESTAMPTZ` | `java.time.Instant` | UTC-aware `datetime` | ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`) |
| `EnergyConsumedKwh` / `energy_consumed_kwh` (`energyKwh`) | `NUMERIC(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Kilowatt-hours (`kWh`), `>= 0` |
| `PowerW` / `power_w` (`powerW`) | `NUMERIC(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Watts (`W`), `>= 0` (converted to `kW` = `powerW / 1000` in analytics if needed) |
| `VoltageV` / `voltage_v` (`voltageV`) | `NUMERIC(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Volts (`V`), `>= 0` |
| `CurrentA` / `current_a` (`currentA`) | `NUMERIC(18, 4)` | `BigDecimal` | `Decimal` / validated numeric | Amperes (`A`), `>= 0` |

> **Explicit Legacy Bug Prevented:** Legacy Track 1 used `ConsumptionKWh`, Track 2 used `energy_kwh` and `power_w`, and Track 3 used `EnergyConsumedKwh` with `VARCHAR(50)` IDs. This contract unifies all identifiers as `BIGINT`, uses `energy_consumed_kwh` in `dw.fact_energy_consumption`, `energy_kwh` in operational/ETL records, and `energyKwh` in canonical JSON.

---

## 2. Contract A — Operational Reading Ingestion API (`POST /api/v1/readings`)

- **Request JSON (Canonical Implemented Contract):**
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
- **Validation Rules (V008):** `energyKwh` is required and `>= 0`. Power, voltage, and current are optional because some real sources do not measure them; when present they must be parseable and `>= 0`. Missing channels remain null, never fabricated zeroes. `meterId` must reference an active `op.Meters` record; `readingTimestampUtc` must include explicit UTC offset (`Z` or `+00:00`).
- **Response Semantics:**
  - First valid submission → `201 Created` (persisted in `op.EnergyReadings`, evaluated by `RuleEngineService`).
  - Exact duplicate retry → Implemented deterministic `200 OK` with `"status": "DUPLICATE_IGNORED"` and zero duplicate writes.
  - Validation violation → `400 Bad Request` with RFC 7807 `fieldErrors` envelope (`API_STANDARDS.md`).

---

## 2A. Contract A2 — Multi-Source Telemetry & Live Workspace (ADR-0011)

### Source Ingestion

- `POST /api/v1/sources/cairo-https/events` with `application/json`: accepts `event_id`, `meter_id`, `timestamp`, `energy_kwh`, `power_w`, `voltage`, `current`.
- `POST /api/v1/sources/alex-edge/events` with `application/json`: accepts compact `id`, `meter`, `ts`, `kwh`, `w`, `v`, `a`.
- `POST /api/v1/sources/giza-scada/events` with `text/csv`: one header plus one record containing `event_id,meter_code,recorded_at,consumption,power,voltage,current`.
- V008 adds `POST /api/v1/sources/uci-sceaux-json/events` (JSON with measured channels and documented interval derivations), `POST /api/v1/sources/london-lcl-csv/events` (`text/csv` with energy only), and `POST /api/v1/sources/ausgrid-nsw-json/events` (compact hourly-load JSON).
- All six streaming adapters normalize to the existing canonical reading service and `(meterId, readingTimestampUtc)` natural key. Responses use `201 ACCEPTED`, `200 DUPLICATE_IGNORED`, or `400 REJECTED` with the durable telemetry-event DTO. Authentication and source-site authorization are mandatory. Real archive sources retain `MEASURED_ARCHIVE`, provenance URL, licence, source time zone, observation period, and derivation note in the registry; replay does not imply live physical connectivity.

### Durable Lineage

`V006` adds `op.telemetry_sources`, `op.telemetry_events`, nullable `op.energy_readings.source_id/source_event_id`, and `op.meters.source_id`. The extract view retains all V001 columns in their original order and appends `source_id` and `source_event_id`. Existing ETL consumers therefore keep their ordinal bindings.

### Workspace and Streaming

- `GET /api/v1/auth/me` returns `{ username, role, siteIds }` after Basic/BCrypt verification.
- `GET /api/v1/workspace` returns `{ user, sites, equipment, meters, sources, events, alerts }`, already filtered by server-authorized site scope.
- `GET /api/v1/sources/events` returns the latest 80 durable outcomes for initial load/polling.
- `GET /api/v1/sources/events/stream` returns `text/event-stream`. Named events are `connected`, `heartbeat`, and `telemetry`; telemetry is sent only after commit and only to authorized site subscribers.
- The Next.js BFF exposes same-origin `/api/session` and `/api/backend/*`; browser code never receives the Spring service URL or a plaintext stored credential.

---

## 3. Contract B — Operational-to-Warehouse Extract Boundary (`op.* → dw.*`)

- **Read-Only Extract View (Implemented):** V001 creates `op.vw_etl_energy_readings_extract` joining `op.energy_readings` + `op.meters` + `op.equipment` + `op.sites`; V006/V008 append lineage while retaining the original ordinal bindings.
- **Watermark Cursor:** The current batch pipeline advances `dw.etl_watermarks` with the maximum accepted `reading_timestamp_utc` and source ID inside the load transaction. It does not claim late-arriving SCD handling; that remains optional extension scope.
- **Source-to-Target Mapping Summary (Implemented for the declared source-interval grain):**

| Source (`op.vw_EtlEnergyReadingsExtract` / Raw CSV) | Staging (`dw.StgEnergyReadings`) | Warehouse Target (`dw.*`) | Transformation / Quality Rule |
| :--- | :--- | :--- | :--- |
| `ReadingId` | `SourceReadingId` | `dw.FactEnergyConsumption.SourceReadingId` | Unique natural lineage key (guarantees idempotent fact load). |
| `SiteId`, `EquipmentId`, `MeterId` | `SourceSiteId`, `SourceEquipmentId`, `SourceMeterId` | `SiteKey`, `EquipmentKey`, `MeterKey` | Lookup surrogate keys in `dw.DimSite`, `dw.DimEquipment`, `dw.DimMeter`; quarantine if unknown (`UNKNOWN_ENTITY`). |
| `ReadingTimestampUtc` | `ReadingTimestampUtc` | `DateKey` (`YYYYMMDD`), `TimeKey` (`HHMM` / `HHMMSS`) | Parse & normalize strictly to UTC; quarantine unparseable timestamps (`INVALID_TIMESTAMP`). |
| `EnergyKwh`, `PowerW`, `VoltageV`, `CurrentA` | Same (`DECIMAL(18,4)`) | `EnergyConsumedKwh`, `PowerW`, `VoltageV`, `CurrentA` | Energy required; reject negative or malformed values. V008 preserves null optional channels for unmeasured V/A/W rather than quarantining valid energy-only rows or inventing zeroes. |
| Duplicate `(MeterId, ReadingTimestampUtc)` in batch | Flagged in staging | First valid kept; duplicate recorded in `dw.Quarantine` (`DUPLICATE_READING`) | Never silently drop duplicates without reconciliation accounting! |

---

## 4. Contract C — Warehouse-to-BI Presentation Views (`dw.vw_*`)

Power BI and the optional macOS fallback charts MUST bind **only** to stable semantic views (`dw.vw_EnergyKpiSummary`, `dw.vw_ConsumptionBySite`, `dw.vw_ConsumptionByEquipment`, `dw.vw_HourlyLoadProfile`, `dw.vw_SitePeriodPivot`, `dw.vw_EtlGovernanceStatus`) so internal Star Schema indexing or partitioning changes never break reports.

---

## 5. Schema Evolution & Backward Compatibility Policy

1. **Additive Changes Preferred:** Adding nullable columns or new analytical views is backward-compatible and requires updating this document alongside the migration.
2. **Breaking Changes Controlled:** Renaming/removing fields, changing units, or altering Fact Grain requires a new ADR, coordinated updates across `backend/`, `data-platform/`, and `tests/`, and full regression execution before merge.
