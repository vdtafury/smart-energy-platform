# End-to-End Demonstration Scenario — The 3-Reading Data Journey

> **Purpose:** Provide a realistic, step-by-step live demonstration script showing how smart-meter energy readings flow across the entire integrated system (ASE Operational Layer → ETL & Quality Seam → DW Analytical Layer).  
> **Honesty & Provenance Notice:**
> - All payloads below use **synthetic demonstration data** grounded in the structure of the existing student reference dataset (`Smart-Energy-Data-Pipeline/dataset/energy_readings.csv`, which was verified to contain 242 synthetic rows on `2026-12-01` including 1 duplicate `(meter_id=101, 00:00:00)` and 1 negative row `(meter_id=999, -0.5 kWh)`).
> - **Current Implementation Status:** Every stage below is currently **`PLANNED` in the canonical `smart-energy-platform/` repository**. Where a partial reference exists in one of the three disconnected student archives, it is explicitly tagged **`REFERENCE ONLY (UNINTEGRATED)`**.

---

## 1. Scenario Setup (Synthetic Facility Context)

- **Site:** `Site 1 — Main Industrial Plant (Cairo)` (isolated from `Site 2 — Logistics Depot` to prove RBAC site isolation).
- **Equipment:** `Equipment 10 — HVAC Chiller Unit A` attached to `Site 1`.
- **Smart Meter:** `Meter 101` monitoring `Equipment 10`.
- **Configured Alert Rule (Synthetic Demo Threshold):** `THRESHOLD_BREACH` triggers `HIGH` severity alert when interval consumption exceeds `0.85 kWh` (or `5.00 kWh` depending on agreed interval duration).
- **Users:**
  - `admin_user` (`ADMIN` role) — full access across all sites.
  - `site1_operator` (`SITE_USER` role) — authorized for `Site 1` only; blocked from `Site 2`.

---

## 2. The Three Test Payloads

To demonstrate **operational correctness, idempotency, rule evaluation, alert lifecycle, data quality quarantine, and reconciliation** concisely, we send **three distinct readings**:

### Reading A — Valid Peak Reading *(Triggers Alert + Loads into DW)*
```json
{
  "meterId": 101,
  "readingTimestampUtc": "2026-12-01T01:00:00Z",
  "voltageV": 226.05,
  "currentA": 8.19,
  "powerW": 1851.35,
  "energyKwh": 0.9257
}
```
*(Values taken directly from row 3 of synthetic reference CSV `energy_readings.csv`, upgraded to explicit UTC ISO-8601 format.)*

### Reading B — Exact Duplicate Retry *(Proves Idempotency)*
- Identical `(meterId: 101, readingTimestampUtc: "2026-12-01T01:00:00Z")` resent by a retrying meter gateway.

### Reading C — Corrupt / Negative Reading *(Proves Validation & DW Quarantine)*
```csv
meter_id,timestamp,voltage,current_amp,power_w,energy_kwh
999,2026-12-01 12:00:00,-220,-1,-220,-0.5
```
*(Taken directly from the injected negative row in synthetic reference CSV `energy_readings.csv`.)*
- **At Operational API (`POST /api/readings`):** Rejected immediately with `400 Bad Request` (validation error, never pollutes `op.*`).
- **At Raw Batch/Legacy CSV Feed into ETL:** Caught by the ETL Data Quality Gate, routed to `dw.Quarantine` with `RejectionReasonCode = 'NEGATIVE_KWH'` (and/or `'UNKNOWN_METER'`), and counted in `dw.ReconciliationRuns`.

---

## 3. Stage-by-Stage Execution Walkthrough

| Stage | System Layer | What Happens to Readings A, B, and C | Visual Output Shown to Professor | Canonical Status |
| :--- | :--- | :--- | :--- | :--- |
| **Stage 0: Access Control Check** | ASE — Security (`FR-07`) | `site1_operator` requests `GET /api/sites/2/equipment` → receives **`403 Forbidden`**; requests `GET /api/sites/1/equipment` → receives **`200 OK`** with `HVAC Chiller Unit A`. | Swagger / Postman response comparison proving site-level isolation. | `PLANNED` (`REFERENCE ONLY` in `smart-energy-management/`) |
| **Stage 1: Operational Ingestion** | ASE — Ingestion API (`FR-02`) | **Reading A** passes schema, unit, and non-negative validation → stored in `op.EnergyReadings` → returns **`201 Created`** with `readingId` and `correlationId`. **Reading C** (if sent via API) fails validation → returns **`400 Bad Request`** with structured error payload. | Structured JSON response + correlation ID in structured log (`FR-08`). | `PLANNED` (`REFERENCE ONLY` in `Smart-Energy-Data-Pipeline/`) |
| **Stage 2: Duplicate Prevention** | ASE — Idempotency (`FR-03`) | **Reading B** (retry of Reading A) hits canonical uniqueness key `(MeterId, ReadingTimestampUtc)` → no second DB row written → returns deterministic idempotent response (e.g., `200 OK` / `409 Conflict` per approved API contract). | DB row count remains `1`; concurrency test log shows zero duplicate inserts under parallel requests. | `PLANNED` (`REFERENCE ONLY` in `Smart-Energy-Data-Pipeline/`) |
| **Stage 3: Rule Engine Evaluation** | ASE — Business Logic (`FR-04`, `FR-10`) | **Reading A** (`0.9257 kWh > 0.85 kWh` threshold) is evaluated by `RuleEngineService` iterating polymorphic `ConsumptionRule` implementations → `ThresholdBreachRule` returns `triggered = true`, `severity = HIGH`. | Rule evaluation drawer lights up `ThresholdBreachRule` + shows measured vs. threshold values. | `PLANNED` (`REFERENCE ONLY` in `Smart Energy/`) |
| **Stage 4: Alert Lifecycle & Notification** | ASE — Alerts (`FR-05`, `FR-09`) | Alert `ALT-xxxx` is persisted in `op.Alerts` with status **`OPEN`**. `MockNotificationAdapter` (`SIMULATED`) logs simulated dispatch into `op.AlertNotifications`. Operator calls acknowledge → **`ACKNOWLEDGED`**, then resolve with note → **`RESOLVED`**. Attempting `RESOLVED → OPEN` fails with invalid state transition error. | Interactive State Machine advances `OPEN → ACKNOWLEDGED → RESOLVED` with timestamps and actor names. | `PLANNED` (`REFERENCE ONLY` in-memory in `Smart Energy/`; `SIMULATED` notifier) |
| **Stage 5: Incremental ETL & Quality Gate** | DW — Integration Seam (`DW-05`, `DW-06`) | Python ETL reads `dw.EtlWatermarks` → extracts new readings from `op.EnergyReadings` (plus optional legacy CSV batch containing **Reading C**) into `dw.StgEnergyReadings` → normalizes UTC timestamp into `DateKey` (`20261201`) & `TimeKey` (`0100`), resolves surrogate keys (`SiteKey`, `EquipmentKey`, `MeterKey`). **Reading A** passes; **Reading C** is routed to `dw.Quarantine` (`NEGATIVE_KWH`). | ETL run summary banner: `Extracted: N | Loaded: M | Quarantined: Q`, plus live `dw.Quarantine` row inspection. | `PLANNED` (`REFERENCE ONLY` split across `Smart-Energy-Data-Pipeline/` and `Smart Energy/`) |
| **Stage 6: Warehouse Load & Reconciliation** | DW — Star Schema & Governance (`DW-07`, `DW-11`) | Valid rows load idempotently into `dw.FactEnergyConsumption`. `dw.sp_UpdateWatermark` advances checkpoint. `dw.sp_RunReconciliation` compares source vs. `Fact + Quarantine` and records `Status = 'REVIEW_NEEDED'` (when quarantine > 0 and diff = 0) or `'MATCHED'` in `dw.ReconciliationRuns`. | Reconciliation table showing `CountDiff = 0` and `KwhDiff = 0.0000` (proving zero silent data loss). | `PLANNED` (`REFERENCE ONLY` SQL in `Smart Energy/`) |
| **Stage 7: OLAP & BI Insights** | DW — Presentation (`DW-09`, `DW-12`) | Analytical SQL queries (`GROUP BY ROLLUP`, `GROUPING SETS`) and the authored PBIP dashboard over the governed star schema. Reading A appears under `Site 1 → HVAC Chiller Unit A → 01:00 (Night)` with interactive **Roll-up / Drill-down / Slice / Dice** in the SQL/web fallback; Desktop rendering is a separate acceptance step. | SQL snapshot KPI & hourly chart are executed; PBIP source is authored and statically checked. A real Desktop refresh/screenshot is not yet claimed. | `IMPLEMENTED (source) / DESKTOP UNVERIFIED` |

---

## 4. Failure-Resilience Plan for Live Presentation Day

If live SQL Server or network hiccups occur in the lecture hall during grading:
1. The **Interactive Walkthrough Shell** (`VIS-01`..`VIS-06`) runs **100% locally offline** with captured, verified test outputs and reconciliation snapshots (clearly labeled `CAPTURED VERIFIED RUN`).
2. The live Swagger + ETL + SQL Server demo runs locally on the laptop via Docker/local runtime when available, seamlessly reinforcing the visual walkthrough without risking a broken blank screen.
