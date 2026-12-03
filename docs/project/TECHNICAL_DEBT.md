# Technical Debt Register

> **Rule:** Never hide known limitations, temporary workarounds, or deferred work. Every item records severity, impact, responsible area, and concrete resolution path.

---

| Debt ID | Severity | Area / Owner | Description | Impact | Recommended Resolution | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TD-001` | High | Architecture (`docs/architecture/decisions/`) | All 8 core ADRs (`ADR-0001`–`ADR-0008`) are currently `Proposed` and awaiting owner sign-off. | Blocks bootstrapping `backend/`, `data-platform/`, and `infrastructure/` code. | Review and explicitly mark ADRs `Accepted` (or revise) during M2 review. | `Open` |
| `TD-002` | High | Requirements (`docs/requirements/`) | `REQUIREMENTS_BASELINE.md` contains draft placeholders (`OQ-03..13`), notably Fact Grain (`OQ-05`), Tariff cost scope (`OQ-06`), and exact timestamp/duplicate semantics (`OQ-07`, `OQ-08`). | Prevents finalizing DDL migrations and exact OLAP business queries. | Ratify SRS baseline with owner/team before starting M3. | `Open` |
| `TD-003` | Medium | Local Environment (`docs/development/`) | Target workstation (Apple Silicon M1 Pro) currently lacks installed Java 21 JDK and Docker/OrbStack runtime in shell; Python is system `3.9.6`. | Build and container checks cannot be locally executed until tools are installed. | Install Temurin JDK 21 (`arm64`), Python 3.11+ `venv`, and OrbStack/Docker Desktop in M2. | `Open` |
| `TD-004` | Medium | Legacy Reference Cleanup (`../`) | Three disconnected legacy student directories and ZIPs remain in parent workspace with broken UML links, committed `target/` artifacts, and weak demo passwords. | Risk of confusion if an agent accidentally inspects or edits legacy code instead of `smart-energy-platform/`. | Keep untouched during M1–M2 per policy; archive or remove only after explicit owner approval once canonical modules replace them. | `Open (Governed)` |
| `TD-005` | Low | CI/CD (`.github/workflows/`) | Only `foundation-checks.yml` (hygiene, links, secrets) is active; Java, Python, and SQL CI workflows do not exist yet. | Expected during Foundation milestone — no fake checks added. | Add real `backend-ci.yml`, `etl-ci.yml`, and `integration-ci.yml` as milestones M3–M6 are built (`QUALITY_GATES.md`). | `Open (Planned)` |
| `TD-006` | Low | Notifications (`backend/`) | MVP notification dispatch uses `MockNotificationAdapter` (`FR-009`), not real SMTP/SMS/push delivery. | Suitable for academic scope, but must never be presented as live external messaging. | Keep explicitly labeled `SIMULATED` in docs, API responses, and presentation; swap via `NotificationSender` interface if ever extended. | `Accepted MVP Scope` |
