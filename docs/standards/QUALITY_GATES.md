# Automated Quality Gates & CI Policy

> **Honesty Principle:** CI workflows must only claim to validate components that genuinely exist and checks that actually execute. This register distinguishes active gates from optional tooling enhancements; it does not infer a check from a tool merely appearing in a plan.

---

## 1. Currently Active Quality Gates

Implemented in [foundation-checks.yml](../../.github/workflows/foundation-checks.yml) and [platform-ci.yml](../../.github/workflows/platform-ci.yml), with local commands in [`../development/COMMANDS_REFERENCE.md`](../development/COMMANDS_REFERENCE.md).

| Gate ID | Check | What Actually Executes | Status |
| :--- | :--- | :--- | :--- |
| `QG-01` | Required Foundation Inventory | Mandatory root, standards, governance and template files are checked in the foundation workflow. | **ACTIVE & VERIFIED** |
| `QG-02` | Internal Markdown Link Integrity | Relative Markdown links resolve in the clean CI checkout. | **ACTIVE & VERIFIED** |
| `QG-03` | Secrets & `.env` Hygiene | Forbidden committed environment files are checked; real secret values remain outside Git. | **ACTIVE & VERIFIED** |
| `QG-04` | Configuration & YAML Syntax | GitHub parses active workflows on execution; structured CI configuration is exercised by real jobs. No separate all-file YAML parser claim is made. | **ACTIVE & VERIFIED** |
| `QG-05` | Backend Java / Spring Boot | `mvn -B -DskipTests package`, `mvn -B test`, JUnit EP/BVA/state/security/integration tests, packaged-JAR startup and production-container startup. Checkstyle/Spotless is **not** active. | **ACTIVE & BASELINE-VERIFIED** |
| `QG-06` | Python ETL & Producers | Standard-library unit suites for transforms, EP/BVA, tariff, producer payloads, real archives and dry runs; synthetic generation and double ETL. Ruff/pytest is **not** required by the active job. | **ACTIVE & BASELINE-VERIFIED** |
| `QG-07` | PostgreSQL Migrations & DW | Clean PostgreSQL 16 service, V001–V008 migration application, Hibernate validation, semantic views, dimensions and OLAP/reconciliation smoke. This replaces the obsolete planned SQL Server gate. | **ACTIVE & BASELINE-VERIFIED** |
| `QG-08` | Cross-Cutting Integration | Authenticated HTTP, persistence, idempotency, alert state, site authorization, post-commit SSE, workspace reload, synthetic double-load reconciliation and measured operational/fact lineage. | **ACTIVE & BASELINE-VERIFIED** |
| `QG-09` | Security & Dependency Audit | Foundation secret hygiene and `npm audit --audit-level=high`. `pip-audit` and Maven dependency-check are **not** active and must not be claimed. | **PARTIALLY ACTIVE** |
| `QG-10` | Presentation Frontend | Exact lockfile install, ESLint, strict TypeScript, Vitest and production Next.js build. Current local revision: 10 files / 44 tests / 24 routes; the remote run attached to the commit is authoritative. | **ACTIVE & LOCALLY VERIFIED** |

The pre-ASE application-CI baseline is GitHub Actions run `47399848291`, where all four platform jobs passed. Each subsequent revision must earn its own run.

---

## 2. Optional Tooling Enhancements (Not Active Gates)

These are recommendations only until a real workflow step executes them:

| Candidate | Potential value | Activation requirement |
| :--- | :--- | :--- |
| Checkstyle or Spotless | Additional Java style enforcement | Add configuration and an executed CI step; do not claim it from Maven compilation. |
| Ruff / pytest | Alternative Python lint/test tooling | Add locked tooling and execute it alongside or instead of the current standard-library suites. |
| `pip-audit` | Python dependency vulnerability checks | Add an explicit CI step and record its result. |
| Maven dependency-check | JVM dependency vulnerability checks | Select a maintained plugin/policy and execute it in CI. |
| Public deployment acceptance | Public HTTPS, env/secrets, health, persistence, backup and SSE topology checks | Provision actual services and run `PUBLIC_DEPLOYMENT.md`; local/container smoke is insufficient. |
| Power BI acceptance | Desktop model/measures/report and Service evidence | Execute the Windows guide and validate exact totals; web charts are insufficient. |

---

## 3. Merge Rule

No Pull Request may be merged to `main` if any **Active** quality gate fails, or if a newly introduced module lacks its corresponding unit tests and documentation updates (`DEFINITION_OF_DONE.md`). An open external/human dependency must remain visible rather than being represented as a skipped green gate.
