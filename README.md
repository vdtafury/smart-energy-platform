# Smart Energy Management System — Canonical Platform Repository

> **Repository Status:** `CORE PLATFORM + REAL MEASURED-ARCHIVE REPLAY + SPRING/POSTGRESQL/SSE — PUBLIC DEPLOYMENT & POWER BI PLANNED`
> **Execution Policy:** Priority-First, Quality-Driven Execution (zero arbitrary timelines or multi-day estimates; legacy PDF multi-day plan is **not binding** as ~1 day remains — see [`docs/project/EXECUTION_POLICY.md`](./docs/project/EXECUTION_POLICY.md)).

---

## 1. What This Project Is

The **Smart Energy Management System** is a single integrated university software and data platform engineered to satisfy two courses taught by **Prof. Dr. Farouk Ibrahim** simultaneously:

1. **Advanced Software Engineering (ASE — `CSE232 / CSE242 / CS488`)** — Delivered through the **Operational Domain** (`backend/`): requirements engineering, balanced DFD & UML modeling, modular object-oriented architecture, site/equipment/meter management, timestamped energy-reading ingestion with idempotency, an extensible rule engine, alert lifecycle management, role-based site isolation, structured observability, testing (unit/integration/EP/BVA/state-transition), and CI/CD.
2. **Data Warehousing (DW — `CS314`)** — Delivered through the **Analytical Domain** (`data-platform/`): OLTP-vs-OLAP separation, controlled extraction, staging, data cleansing/normalization, data quality governance (`Quarantine`), incremental loading (`Watermarks`), reconciliation, dimensional Star Schema modeling, SQL OLAP analysis (`Roll-up`, `Drill-down`, `Slice`, `Dice`, `Pivot`), and Business Intelligence reporting.

**Guiding Principle:** Academic correctness and architectural clarity come before implementation speed. Every major concept taught in both courses must trace to an identifiable artifact, implementation, test, and visual proof.

---

## 2. Recommended Onboarding Path (10-Step Learning Path)

1. **Start here:** Read this `README.md` (and [`AGENTS.md`](./AGENTS.md) if you are an AI agent).
2. **Understand project discovery & academic audit:** Review `../analysis/` and `../analysis/visual-presentation/` (preserved untouched outside this canonical workspace).
3. **Read the architecture overview:** [`docs/architecture/ARCHITECTURE_OVERVIEW.md`](./docs/architecture/ARCHITECTURE_OVERVIEW.md).
4. **Understand governance & integration boundaries:** [`docs/architecture/ARCHITECTURE_GOVERNANCE.md`](./docs/architecture/ARCHITECTURE_GOVERNANCE.md) and [`docs/architecture/INTEGRATION_CONTRACTS.md`](./docs/architecture/INTEGRATION_CONTRACTS.md).
5. **Read the Engineering Constitution:** [`docs/standards/`](./docs/standards/) (principles, coding, architecture, database, API, testing, observability, security, Git, DoD).
6. **Review pending Architecture Decision Records:** [`docs/architecture/decisions/README.md`](./docs/architecture/decisions/README.md).
7. **Review requirements & academic traceability:** [`docs/requirements/README.md`](./docs/requirements/README.md) and [`docs/requirements/TRACEABILITY_MATRIX.md`](./docs/requirements/TRACEABILITY_MATRIX.md).
8. **Prepare your local environment (Apple Silicon macOS primary):** [`docs/development/REPRODUCIBLE_ENVIRONMENT.md`](./docs/development/REPRODUCIBLE_ENVIRONMENT.md) and [`docs/development/COMMANDS_REFERENCE.md`](./docs/development/COMMANDS_REFERENCE.md).
9. **Learn how to contribute:** [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`docs/standards/GIT_WORKFLOW.md`](./docs/standards/GIT_WORKFLOW.md).
10. **Check current verification status & risks:** [`docs/FOUNDATION_VALIDATION_REPORT.md`](./docs/FOUNDATION_VALIDATION_REPORT.md), [`docs/project/TECHNICAL_DEBT.md`](./docs/project/TECHNICAL_DEBT.md), and [`docs/project/ENGINEERING_RISKS.md`](./docs/project/ENGINEERING_RISKS.md).

---

## 3. Repository Structure

| Path | Ownership / Purpose | Current State |
| :--- | :--- | :--- |
| `backend/` | Operational application (ASE domain) | **Implemented & CI-verified:** modular Spring Boot API, RBAC/site isolation, rules/alerts, heterogeneous source adapters, durable outcomes, workspace bootstrap, and scoped SSE |
| `data-platform/` | Operational/DW schemas, migrations, Python ETL, OLAP SQL, datasets | **V001–V008 implemented:** six-site/36-meter registry, measured-archive provenance, partial channels, source-lineage and warehouse schemas; synthetic 10K and real-archive replay gates |
| `infrastructure/` | Docker Compose, local environment setup, deployment scripts | **Implemented for local PostgreSQL/backend startup; public deployment pending** |
| `tests/` | Cross-cutting integration, contract, API, and E2E test suites | **Packaged HTTP → PostgreSQL → alert → SSE plus real-source SSE and warehouse lineage gates** |
| `presentation/` | Core product UI + independent DW/ASE routes (ADR-0009–0011) | **Operational workspace + eight DW chapters implemented:** simulation/live BFF, SSE, executed SQL/OLAP explorers, 22 frontend tests; ASE chapters planned |
| `docs/` | Engineering standards, architecture, ADRs, data governance, requirements, templates | **Established & Validated** |
| `.github/workflows/` | Automated CI quality gates (runs only checks that genuinely exist) | **Python, Next.js, Spring Boot/PostgreSQL 16, and real SSE jobs passed in run 47212070755** |

---

## 4. What Is Implemented vs. Planned

- **Established Now:** Repository governance; accepted ADRs; Spring Boot operational modules; V001–V008 PostgreSQL/Flyway migrations; durable multi-source ingestion; real role enforcement and alert persistence; scoped post-commit SSE; Python ETL with PostgreSQL replay/reconciliation and OLAP verification; a dual-mode Next.js product workspace; and eight independent DW presentation chapters.
- **Real Measurements:** Three attributed public archives contribute 26 meters and 3,456 replayable measurement events across Sceaux, London, and New South Wales. Raw layouts, actual timestamps/geography, missing channels, derivations, and licenses are preserved. This is finite historical replay—not live physical-device connectivity. See the [real measured-data guide](./docs/data/REAL_MEASURED_DATA.md) and [executed replay evidence](./docs/data/REAL_MEASUREMENT_EVIDENCE.md).
- **Verification Scope:** GitHub Actions run `47212070755` passed Python ETL/producer tests, the then-current 13 frontend tests/build/audit, Spring unit and PostgreSQL integration tests, and packaged-JAR HTTP → DB → alert → SSE → reload verification. The current 15-test suite and real-browser resilience checks are documented in the [live integration handoff](./docs/handoffs/2026-12-03-live-operational-integration.md). Local preview checks are documented separately in the latest handoff.
- **Deployment Readiness:** A repository-root production Docker image, Render Blueprint, and [public deployment guide](./docs/development/PUBLIC_DEPLOYMENT.md) are prepared. CI builds the container and executes the same real HTTP/SSE smoke inside it; no public service is provisioned yet.
- **Not Yet Implemented:** Presently connected physical meters or continuously refreshed utility feeds, deep ASE presentation chapters, a Power BI `.pbix`/publication, and a verified public deployment. The independent `/data-warehouse` snapshot remains explicitly synthetic rather than being mislabelled as a live real-data BI feed.

> **Important:** Legacy student archives in the parent workspace (`Smart Energy/`, `Smart-Energy-Data-Pipeline/`, `smart-energy-management/` and their `.zip` files) are **untrusted reference material** and remain untouched outside this repository. Never blindly copy legacy code into `smart-energy-platform/`.
