# Automated Quality Gates & CI Policy

> **Honesty Principle:** CI workflows MUST ONLY claim to validate components that genuinely exist in the repository. Currently executable checks and planned future checks are strictly separated below.

---

## 1. Currently Active Quality Gates (Foundation Milestone — Executable Today)

Implemented in [`.github/workflows/foundation-checks.yml`](../../.github/workflows/foundation-checks.yml) and runnable locally via `docs/development/COMMANDS_REFERENCE.md`:

| Gate ID | Check | What It Verifies | Status |
| :--- | :--- | :--- | :--- |
| `QG-01` | Required Foundation Inventory | All mandatory root files, Engineering Constitution standards, governance docs, and templates exist. | **ACTIVE & VERIFIED** |
| `QG-02` | Internal Markdown Link Integrity | Every relative Markdown link across `smart-energy-platform/` resolves to an existing file (zero broken doc/diagram links). | **ACTIVE & VERIFIED** |
| `QG-03` | Secrets & `.env` Hygiene | Zero committed `.env` / secret files present in the repository tree. | **ACTIVE & VERIFIED** |
| `QG-04` | Configuration & YAML Syntax | `.github/workflows/*.yml`, `.editorconfig`, and structured config files parse cleanly without syntax errors. | **ACTIVE & VERIFIED** |
| `QG-10` | Presentation Frontend | `presentation/`: exact lockfile install, ESLint, strict TypeScript, Vitest content/interaction tests, production Next.js build, and dependency audit. | **ACTIVE; LOCAL MILESTONE 01 VERIFIED** |

---

## 2. Planned Quality Gates (Activated Per Milestone Once Modules Exist)

These checks will be added to GitHub Actions **only** when their corresponding ADRs are `Accepted` and the target modules are created:

| Gate ID | Target Subsystem | Planned Automated Check | Activation Trigger |
| :--- | :--- | :--- | :--- |
| `QG-05` | `backend/` (Java / Spring Boot) | Maven compile (`mvn -B verify`), formatting/Checkstyle or Spotless, JUnit 5 unit tests (EP/BVA, rules, alert state transitions). | After `ADR-0001` & `ADR-0002` accepted and backend bootstrapped. |
| `QG-06` | `data-platform/etl/` (Python) | `ruff` lint/format check, `pytest` unit tests for transformations, quarantine routing, and synthetic generator determinism. | After `ADR-0005` accepted and Python ETL bootstrapped. |
| `QG-07` | `data-platform/database/` (SQL Server) | Migration script ordering & syntax check + clean DB initialization against ephemeral SQL Server container in CI. | After `ADR-0003`, `ADR-0004` & `ADR-0008` accepted. |
| `QG-08` | Cross-Cutting Integration (`tests/`) | API integration tests (idempotency concurrency, RBAC `403` site isolation) + ETL end-to-end reconciliation balance (`CountDiff = 0`). | After operational API + ETL + DB milestones are integrated. |
| `QG-09` | Security & Dependency Audit | Secret scanning + dependency vulnerability check (`pip-audit` / Maven dependency check). | Activated alongside `QG-05` & `QG-06`. |

---

## 3. Merge Rule

No Pull Request may be merged to `main` if any **Active** quality gate fails, or if a newly introduced module lacks its corresponding unit tests and documentation updates (`DEFINITION_OF_DONE.md`).
