# AGENTS.md — Root Instructions for All AI Agents

> **Read this file FIRST before inspecting code, proposing designs, or editing any file inside `smart-energy-platform/`.**  
> This repository is designed so any AI agent (regardless of model or prior chat history) can understand the project, follow one coherent engineering constitution, and produce verifiable work.

---

## 1. Project Identity & Dual Academic Mission

- **System:** Smart Energy Management System (`smart-energy-platform/`).
- **Primary Mission:** Serve two university courses taught by **Prof. Dr. Farouk Ibrahim** through **one coherent, integrated system**:
  1. **Advanced Software Engineering (ASE)** → Operational Software Domain (`backend/`): requirements engineering, balanced DFD/UML modeling, OO design, modular architecture, ingestion, idempotency, rules, alerts, site-isolated security, testing, CI/CD.
  2. **Data Warehousing (DW)** → Analytical Data Platform (`data-platform/`): OLTP-vs-OLAP separation, source integration, staging, batch ETL, data quality (`Quarantine`), incremental loading (`Watermarks`), reconciliation, Star Schema dimensional modeling, SQL OLAP, BI reporting.
- **Curriculum-First Rule:** Every technical design choice must align with and visibly demonstrate the concepts taught in the courses. Never add over-engineered infrastructure (e.g., Kubernetes, Kafka, microservices) without an approved requirement and ADR.

---

## 2. Canonical Workspace & Untrusted Reference Boundary

- **Canonical Repository:** `smart-energy-platform/` (this directory). All new engineering work happens **only** here.
- **Untrusted Reference Material:** The parent directory (`../`) contains legacy student submissions (`Smart Energy/`, `Smart-Energy-Data-Pipeline/`, `smart-energy-management/` and their `.zip` files) and discovery reports (`../analysis/`).
  - **NEVER** modify, rename, delete, or overwrite files in the parent directory or legacy student folders.
  - **NEVER** blindly copy code or SQL from legacy submissions without re-validating against `docs/standards/` and approved ADRs.

---

## 3. Repository Map & Scoped Agent Instructions

When working inside a specific subsystem, you MUST ALSO read its scoped `AGENTS.md`:

| Directory | Subsystem | Scoped Instructions |
| :--- | :--- | :--- |
| `backend/` | Operational Backend (ASE) | [`backend/AGENTS.md`](./backend/AGENTS.md) |
| `data-platform/` | Schemas, Migrations, ETL, OLAP, Datasets (DW) | [`data-platform/AGENTS.md`](./data-platform/AGENTS.md) |
| `infrastructure/` | Docker, Local Dev, CI/CD | [`infrastructure/AGENTS.md`](./infrastructure/AGENTS.md) |
| `tests/` | Integration, Contract, API, E2E Tests | [`tests/AGENTS.md`](./tests/AGENTS.md) |
| `docs/` | Architecture, Standards, Requirements, ADRs | [`docs/AGENTS.md`](./docs/AGENTS.md) |

---

## 4. Mandatory Engineering Constitution & Governance Docs

Before proposing or writing code, consult the relevant documents:

- **Agent Collaboration & Handoff Protocol:** [`docs/standards/AI_AGENT_PROTOCOL.md`](./docs/standards/AI_AGENT_PROTOCOL.md)
- **Engineering Principles:** [`docs/standards/ENGINEERING_PRINCIPLES.md`](./docs/standards/ENGINEERING_PRINCIPLES.md)
- **Coding Standards (Java / Python / T-SQL):** [`docs/standards/CODING_STANDARDS.md`](./docs/standards/CODING_STANDARDS.md)
- **Architecture Standards & Governance:** [`docs/standards/ARCHITECTURE_STANDARDS.md`](./docs/standards/ARCHITECTURE_STANDARDS.md) & [`docs/architecture/ARCHITECTURE_GOVERNANCE.md`](./docs/architecture/ARCHITECTURE_GOVERNANCE.md)
- **Contract-First Integration:** [`docs/architecture/INTEGRATION_CONTRACTS.md`](./docs/architecture/INTEGRATION_CONTRACTS.md)
- **Database & Data Governance:** [`docs/standards/DATABASE_STANDARDS.md`](./docs/standards/DATABASE_STANDARDS.md) & [`docs/data/DATA_GOVERNANCE.md`](./docs/data/DATA_GOVERNANCE.md)
- **API, Security, Observability & Testing:** [`docs/standards/API_STANDARDS.md`](./docs/standards/API_STANDARDS.md), [`docs/standards/SECURITY_STANDARDS.md`](./docs/standards/SECURITY_STANDARDS.md), [`docs/standards/OBSERVABILITY_STANDARDS.md`](./docs/standards/OBSERVABILITY_STANDARDS.md), [`docs/standards/TESTING_STANDARDS.md`](./docs/standards/TESTING_STANDARDS.md)
- **Git, Quality Gates & Definition of Done:** [`docs/standards/GIT_WORKFLOW.md`](./docs/standards/GIT_WORKFLOW.md), [`docs/standards/QUALITY_GATES.md`](./docs/standards/QUALITY_GATES.md), [`docs/standards/DEFINITION_OF_DONE.md`](./docs/standards/DEFINITION_OF_DONE.md)
- **ADRs & Execution Policy:** [`docs/architecture/decisions/README.md`](./docs/architecture/decisions/README.md) & [`docs/project/EXECUTION_POLICY.md`](./docs/project/EXECUTION_POLICY.md)

---

## 5. Mandatory 11-Step Engineering Change Protocol

Every task MUST follow this exact sequence (detailed in `docs/standards/AI_AGENT_PROTOCOL.md`):
1. Read this root `AGENTS.md`.
2. Read the relevant scoped `AGENTS.md`.
3. Understand the assigned requirements (check `docs/requirements/`).
4. Inspect existing implementation and relevant ADRs.
5. Identify affected modules and integration contracts (`docs/architecture/INTEGRATION_CONTRACTS.md`).
6. Propose the implementation approach before coding non-trivial changes.
7. Identify risks and dependencies (check `docs/project/ENGINEERING_RISKS.md`).
8. Implement **only** the approved scope.
9. Run relevant automated checks and tests (see `docs/development/COMMANDS_REFERENCE.md`).
10. Update documentation, traceability, and handoff notes (`docs/templates/AGENT_HANDOFF.md`).
11. Report **actual verified results**, explicitly distinguishing **Completed**, **Partially Completed**, **Blocked**, and **Unverified** work.

---

## 6. Hard Guardrails (What Must NEVER Happen Without Explicit Approval)

1. **NEVER** change an architectural pattern, replace a core technology, or modify a shared API/DB contract without creating/updating an ADR and receiving approval.
2. **NEVER** mark a `Proposed` ADR as `Accepted` on your own.
3. **NEVER** claim a feature is implemented or a test passed unless the code exists and you actually executed and observed the verification result.
4. **NEVER** commit secrets, real passwords, `.env` files, or build outputs (`target/`, `__pycache__/`, `.venv/`).
5. **NEVER** invent artificial day/hour timelines, multi-day plans, or rush past acceptance criteria (Quality-Driven, Priority-First Execution Policy — note that the legacy Arabic PDF's multi-day plan is **not binding**, as we have approximately one day remaining and must prioritize high-impact verified deliverables only).
6. **NEVER** conflate official academic requirements, project-specific requirements, and engineering recommendations.
7. **NEVER** modify legacy student folders or `../analysis/` without explicit user instruction.
