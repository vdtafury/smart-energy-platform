# Milestone-Based, Quality-Driven Execution Policy

> **Status:** `ACTIVE PROJECT GOVERNANCE`  
> **Legacy PDF Notice:** The legacy Arabic planning file (`../../خطة وتوزيع مهام مشروع إدارة الطاقة الذكية (7 أيام).pdf`) cannot be edited directly as a PDF, and its multi-day allocation is **NOT binding and MUST NOT be followed**. We are **not** working on a multi-day plan — we are operating under **tight final-stretch constraints (approximately one day remaining)** where every action must maximize verified academic and engineering impact.

---

## 1. Core Execution Rules

1. **Zero Artificial Timelines or Multi-Day Estimates:** Never attach arbitrary day counts, hour allocations, or fixed schedules to milestones, phases, or tasks.
2. **Urgent Priority-First Focus (~1 Day Remaining):** Prioritize strictly the highest-impact core deliverables for **ASE** and **DW** first; explicitly defer low-value boilerplate.
3. **Quality Gates Control Progression:** Advance to the next milestone ONLY when the current milestone's explicit acceptance criteria and verification checks have passed.
4. **Zero Silent Shortcuts:** Never reduce testing, security enforcement, data reconciliation, or documentation truthfulness.
5. **Evidence-Only Completion:** Never claim a milestone or feature is complete without reproducible command output, test results, or inspected artifacts.

---

## 2. Prioritized Milestone Roadmap (Dependencies & Priority Only — Zero Time Allocations)

| Milestone | Priority | Objective | Entry Dependencies | Exit Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **M0 — Discovery & Academic Audit** | Blocker | Audit curriculum, legacy submissions, and presentation direction. | Workspace materials | `../analysis/` complete & reviewed. *(Done)* |
| **M1 — Engineering Foundation** | Blocker | Establish canonical repo, standards, agent governance, contracts, ADRs, and active CI hygiene. | M0 reviewed | `smart-energy-platform/` validated via `FOUNDATION_VALIDATION_REPORT.md`. *(Done)* |
| **M2 — Baseline Lock & ADR Ratification** | Blocker | Ratify `ADR-0001`–`ADR-0008` (PostgreSQL 16, Tariff/Cost, HTTP Basic, 15-min grain). | M1 approved | All core ADRs marked `Accepted`. *(Done)* |
| **M3 — Unified Data Schema & Migrations** | Blocker | Implement PostgreSQL 16 Flyway migrations (`V001`–`V005`), least-privilege DB roles, `op.vw_etl_energy_readings_extract`, and 6-Dim Star Schema. | M2 complete | Migrations & roles scripts created; ready for PostgreSQL execution. *(Implemented — awaiting local Docker/DB run)* |
| **M4 — Operational Core & Security (ASE)** | High | Implement Modular Monolith (`site`, `equipment`, `meter`, `security`) with RBAC, site isolation, OpenAPI/Swagger, structured logging, and JUnit 5 security tests. | M3 complete | Code & tests implemented; awaiting JDK 21/Maven run or GitHub Actions CI run. |
| **M5 — Ingestion, Rules & Alert Lifecycle (ASE)** | High | Implement `POST /api/v1/readings` (validation + DB idempotency), polymorphic `ConsumptionRule` engine, persisted `AlertLifecycleService`, `MockNotificationAdapter`, EP/BVA/state-transition tests, balanced DFDs & UML diagrams. | M4 complete | Code, diagrams & tests implemented; awaiting Maven/CI execution. |
| **M6 — ETL Pipeline, Quality Gate & Reconciliation (DW)** | High | Deterministic synthetic dataset generator (`SYNTHETIC`), Python incremental ETL, `dw.quarantine`, set-based Star Schema load, and `dw.fn_run_reconciliation` (`CountDiff == 0`). | M3 & M5 complete | **Verified locally:** 5/5 Python tests PASS; 10,605-row batch reconciled (`10,560` loaded + `45` quarantined, `CountDiff = 0`). |
| **M7 — OLAP Analytics, BI & Storytelling Frontend** | High | PostgreSQL OLAP query pack (`ROLLUP`, `GROUPING SETS`, `Slice`, `Dice`, `Pivot`), `dw.vw_*` views, Power BI `.pbix` (Windows teammate), and a proper high-impact animated storytelling frontend (`presentation/` — to be designed and built cleanly). | M6 complete | OLAP SQL & Power BI guide ready; interactive storytelling frontend explicitly queued for dedicated rebuild. |
| **M8 — Final Academic Evidence & Defense Readiness** | High | Security Analysis, full Traceability Matrix verification, end-to-end PostgreSQL + Spring Boot + ETL + Power BI + Frontend verification. | M7 complete | Every deliverable backed by real executed evidence. |
