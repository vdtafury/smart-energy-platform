# Smart Energy Management System — Requirements Baseline (Draft Skeleton)

> **Baseline Status:** `DRAFT — AWAITING STAKEHOLDER & OWNER SIGN-OFF`  
> **Academic Alignment:** Structured strictly using Prof. Dr. Farouk Ibrahim's **4-Type Requirement Classification Schema** (`Lecture 4 , 5 - Requirements Determination.pdf`, pp. 6–19) and **Verifiable NFR Rules** (pp. 26–32).  
> **Important:** Concrete thresholds, KPIs, and scope boundaries marked `[TBD — OQ-XX]` must be confirmed before finalizing this baseline (`../../analysis/OPEN_QUESTIONS.md`).

---

## 1. Stakeholder Register (`Lecture 4–5`, pp. 3–4)

| Stakeholder | Category (Lecture 4 p. 3) | Primary Interest / Interaction | Origin |
| :--- | :--- | :--- | :--- |
| Facility Administrator (`ADMIN`) | End User / System Manager | Manages sites, equipment, meters, users, site assignments, and alert thresholds across all sites. | `[PROJECT-PROPOSED]` |
| Site Operator (`SITE_USER`) | End User | Monitors assigned sites only; views readings, acknowledges and resolves operational alerts. | `[PROJECT-PROPOSED]` |
| Energy / Business Analyst | End User | Queries Data Warehouse OLAP views and Power BI dashboard to identify peak hours, top consumers, and savings opportunities. | `[PROJECT-PROPOSED]` |
| Facility / Operations Management | System Owner | Uses executive BI insights to reduce energy waste and support capital/maintenance decisions. | `[PROJECT-PROPOSED]` |
| Smart Meter Gateway (Simulated/API Client) | External Stakeholder / Source | Submits periodic timestamped energy readings via ingestion API. | `[PROJECT-PROPOSED]` |
| Course Instructor (Prof. Dr. Farouk Ibrahim) | External Stakeholder / Evaluator | Evaluates explicit application of ASE and DW concepts, diagrams, tests, ETL quality, and BI insights. | `[ACADEMIC]` |

---

## 2. Business Requirements (`BR-*` — Outcome + Group + Action)

| ID | Statement | Origin | Status |
| :--- | :--- | :--- | :--- |
| `BR-001` | To eliminate fragmented manual energy tracking and blind operational spending, Facilities Operations needs to unify real-time meter monitoring and historical analytical reporting into one governed Smart Energy Management System. | `[PROJECT-PROPOSED]` | `Draft` |
| `BR-002` | To demonstrate mastery of both CSE242 (ASE) and CS314 (DW), the engineering team needs to deliver one integrated platform with verifiable evidence mapped to both course syllabi. | `[ACADEMIC]` | `Confirmed` |

---

## 3. Stakeholder Requirements (`SR-*` — `As a..., I can..., to...`)

| ID | Statement | Origin | Status |
| :--- | :--- | :--- | :--- |
| `SR-001` | As a Facility Administrator, I can register and manage sites, equipment, smart meters, and user site permissions to maintain an accurate operational inventory. | `[PROJECT-PROPOSED]` | `Draft` |
| `SR-002` | As a Site Operator, I can view readings and manage consumption alerts strictly for my assigned sites to respond quickly to abnormal loads without seeing other sites' data. | `[PROJECT-PROPOSED]` | `Draft` |
| `SR-003` | As an Energy Analyst, I can analyze historical energy consumption across time, sites, and equipment using multidimensional OLAP cuts to identify peak demand and efficiency opportunities. | `[PROJECT-PROPOSED]` | `Draft` |

---

## 4. Solution Requirements — Functional (`FR-*`)

| ID | Requirement Statement | Acceptance Criteria (Summary) | Origin | Status |
| :--- | :--- | :--- | :--- | :--- |
| `FR-001` | The operational system shall support CRUD management of Sites, Equipment, and Smart Meters linked hierarchically (`Site → Equipment → Meter`). | Valid payloads persist in `op.*`; invalid/missing parent references return `400`/`404`. | `[PROJECT-PROPOSED]` | `Draft (OQ-04)` |
| `FR-002` | The operational system shall ingest timestamped energy readings (`meterId`, `readingTimestampUtc`, `voltageV`, `currentA`, `powerW`, `energyKwh`) and reject negative or malformed measurements. | Valid new reading persists and returns `201 Created`; negative/missing fields return `400 Bad Request` with `fieldErrors`. | `[PROJECT-PROPOSED]` | `Draft (OQ-07)` |
| `FR-003` | The operational system shall prevent duplicate energy readings for the same `(meterId, readingTimestampUtc)` under both sequential and concurrent retries. | Replaying an identical reading never inserts a second row in `op.EnergyReadings` and returns deterministic idempotent status. | `[PROJECT-PROPOSED]` | `Draft (OQ-08)` |
| `FR-004` | The operational system shall evaluate ingested readings against an extensible set of consumption rules (e.g., threshold breach and sustained high consumption). | New rule implementations plug in via `ConsumptionRule` interface without modifying `RuleEngineService` (Open/Closed Principle). | `[PROJECT-PROPOSED]` | `Draft` |
| `FR-005` | The operational system shall manage alert lifecycles across `OPEN → ACKNOWLEDGED → RESOLVED`, recording actor and UTC timestamp, and rejecting illegal state transitions. | Valid transitions persist to `op.Alerts`; illegal transitions (e.g., `RESOLVED → OPEN`) return `409 Conflict`. | `[PROJECT-PROPOSED]` | `Draft` |
| `FR-006` | The operational system shall provide filtered, paginated query endpoints for operational readings and alerts, scoped by caller permissions. | Returns bounded pages filtered by `siteId`, `meterId`, `status`, and UTC date range. | `[PROJECT-PROPOSED]` | `Draft` |
| `FR-007` | The operational system shall enforce role-based access control (`ADMIN`, `SITE_USER`) and site-level data isolation across all site-scoped endpoints. | `SITE_USER` accessing unassigned site returns `403 Forbidden`; unauthenticated request returns `401 Unauthorized`. | `[PROJECT-PROPOSED]` | `Draft (OQ-13)` |
| `FR-008` | The operational system shall log structured events with correlation IDs for ingestion, duplicate suppression, rule triggers, alert transitions, and authorization denials. | Every HTTP request/error response and log line carries `correlationId`; zero secrets logged. | `[PROJECT-PROPOSED]` | `Draft` |
| `FR-009` | The operational system shall dispatch alert notifications through an abstracted `NotificationSender` interface with a clearly labeled `MockNotificationAdapter` in MVP. | Simulated delivery attempts persist audit entries in `op.AlertNotifications` without crashing alert persistence. | `[PROJECT-PROPOSED]` | `Draft (Simulated)` |
| `FR-010` | The Data Warehouse ETL pipeline shall incrementally extract readings using watermarks, clean/normalize data, quarantine invalid/duplicate rows, load the Star Schema idempotently, and run reconciliation. | `dw.ReconciliationRuns` verifies `SourceRecordCount == TargetFactCount + QuarantineCount` (`CountDiff = 0`). | `[ACADEMIC]` / `[PROJECT-PROPOSED]` | `Draft (OQ-05, OQ-08)` |
| `FR-011` | The Data Warehouse analytical layer shall provide SQL OLAP queries (`Roll-up`, `Drill-down`, `Slice`, `Dice`, `Pivot`) and semantic views (`dw.vw_*`) feeding a BI dashboard. | All agreed energy business questions return verified, traceable results from `dw.*`. | `[ACADEMIC]` (`Assignment (2)` pp. 4–5) | `Draft (OQ-10, OQ-12)` |

---

## 5. Solution Requirements — Verifiable Non-Functional (`NFR-*`)

Classified strictly by Prof. Farouk's taxonomy (`Lecture 4–5`, pp. 27–32: **Product / Organizational / External**) with objective `number + unit + condition` criteria:

| ID | NFR Class / Sub-Type | Verifiable Statement | Verification Method | Origin | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `NFR-001` | **Product** — Efficiency / Performance | Single reading ingestion (`POST /api/v1/readings`) shall complete in `< 500 ms` at the 95th percentile under local benchmark load (`[TBD target concurrency]`). | Automated API latency test (`tests/`). | `[ENGINEERING-REC]` / `[ACADEMIC]` | `Draft` |
| `NFR-002` | **Product** — Security | All operational endpoints (except health/local docs) shall require authentication, store passwords only as BCrypt hashes (cost ≥ 10), and reject `100%` of unauthorized cross-site requests with `403 Forbidden`. | Automated Spring Security integration tests. | `[ACADEMIC]` (`ASE-15`) | `Draft` |
| `NFR-003` | **Product** — Reliability / Data Integrity | Zero silent data loss: `100%` of extracted source records in any completed ETL batch shall appear in either `dw.FactEnergyConsumption` or `dw.Quarantine` (`CountDiff == 0` in `dw.ReconciliationRuns`). | Automated ETL reconciliation integration test. | `[ACADEMIC]` (`DW-06`) / `[ENGINEERING-REC]` | `Draft` |
| `NFR-004` | **Product** — Maintainability / Extensibility | Adding a new consumption rule implementation shall require implementing 1 interface (`ConsumptionRule`) with zero edits to `RuleEngineService` orchestration logic. | Code inspection + unit test with custom rule stub. | `[ACADEMIC]` (`ASE-05`, `ASE-09`) | `Draft` |
| `NFR-005` | **Organizational** — Development Standard | All source code, SQL migrations, and documentation shall conform to `docs/standards/` and pass active automated CI quality gates (`QUALITY_GATES.md`) prior to merge into `main`. | GitHub Actions CI run + PR review checklist. | `[ACADEMIC]` (`ASE-11`, `ASE-14`) | `Active (Foundation)` |
| `NFR-006` | **Organizational** — Portability / Environment | The full development and testing workflow (excluding Windows-only Power BI Desktop authoring) shall run reproducibly on an Apple Silicon macOS workstation with `16 GB` RAM without paid cloud services. | Local setup execution verified in validation report. | `[ENGINEERING-REC]` | `Draft` |
| `NFR-007` | **External** — Interoperability / Data Format | All operational API timestamps and ETL interchange timestamps shall conform to ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`) and SI energy units (`kWh`, `W`, `V`, `A`). | Contract tests + JSON schema validation. | `[ENGINEERING-REC]` | `Draft (OQ-07)` |

---

## 6. Transition Requirements (`TR-*` — Temporary As-Is → To-Be)

| ID | Statement | Origin | Status |
| :--- | :--- | :--- | :--- |
| `TR-001` | Before final demonstration, deterministic synthetic historical energy datasets (explicitly labeled `SYNTHETIC`, including intentional duplicates and invalid negative rows) shall be seeded into the operational/staging test environment to validate both idempotency and quarantine flows. | `[PROJECT-PROPOSED]` / `[ENGINEERING-REC]` | `Draft` |
| `TR-002` | Before final grading presentation, a concise evaluator walkthrough guide and a dedicated interactive storytelling frontend (`presentation/`) shall be prepared so evaluators can rapidly understand the complete ASE + DW architecture and data journey. | `[ACADEMIC]` (`ASE-18`, `DW-12`) | `Draft` |

---

## 7. Core Business Rules & Constraints (`RULE-*`)

- `RULE-001`: Energy (`kWh`), power (`W`), voltage (`V`), and current (`A`) readings MUST be `>= 0`.
- `RULE-002`: Each `(MeterId, ReadingTimestampUtc)` pair represents at most one accepted operational reading.
- `RULE-003`: Alert states transition strictly along `OPEN → ACKNOWLEDGED → RESOLVED` (direct `OPEN → RESOLVED` allowed only if explicitly approved during requirements sign-off).
- `RULE-004`: Operational backend (`backend/`) NEVER accesses `dw.*`; analytical ETL (`data-platform/etl/`) NEVER writes to `op.*`.
- `RULE-005`: Fact grain (`OQ-05`) and Tariff cost scope (`OQ-06`) MUST be explicitly ratified before writing `dw.FactEnergyConsumption` DDL.
