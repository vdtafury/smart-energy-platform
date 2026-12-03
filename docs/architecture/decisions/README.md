# Architecture Decision Records (ADR) Index

> **Status:** All 8 core architectural decisions below were reviewed and explicitly **`Accepted`** by the project owner on `2026-12-02` (Milestone M2 ratified). Implementation in `smart-energy-platform/` strictly adheres to these decisions.

---

## ADR Register

| ADR ID | Decision Topic | Status | Summary of Accepted Choice |
| :--- | :--- | :--- | :--- |
| [`ADR-0001`](./ADR-0001-modular-monolith-architecture.md) | Operational Application Architecture | `Accepted` | **Modular Monolith** (`site`, `equipment`, `meter`, `ingestion`, `rules`, `alerts`, `security`) |
| [`ADR-0002`](./ADR-0002-java-and-spring-boot-baseline.md) | Backend Runtime & Framework | `Accepted` | **Java 21 LTS + Spring Boot 3.4.5 + Maven** |
| [`ADR-0003`](./ADR-0003-sql-server-and-schema-separation.md) | Database Engine & Schema Separation | `Accepted` | **PostgreSQL 16 (native `arm64`)** — single DB (`smart_energy_platform`), strict `op.*` & `dw.*` schemas + least-privilege roles + **6-Dim Star Schema including `dim_tariff` & `cost_amount` (15-min grain)** |
| [`ADR-0004`](./ADR-0004-database-migration-strategy.md) | Database Schema Versioning & Migrations | `Accepted` | **Flyway versioned plain-SQL migrations** (`V001`..`V006`) + Hibernate `ddl-auto=validate` |
| [`ADR-0005`](./ADR-0005-python-batch-etl-and-quality-gate.md) | ETL Architecture & Data Quality Control Plane | `Accepted` | **Python batch ETL** + set-based PostgreSQL load, `dw.quarantine`, `dw.etl_watermarks`, `dw.reconciliation_runs` |
| [`ADR-0006`](./ADR-0006-authentication-and-site-isolation.md) | Authentication, RBAC & Site Isolation | `Accepted` | **Spring Security Stateless HTTP Basic + BCrypt + centralized `SiteAccessAuthorizationService`** (`ADMIN`, `SITE_USER`) |
| [`ADR-0007`](./ADR-0007-presentation-and-bi-strategy.md) | Presentation & BI Strategy | `Revised (Frontend Pending)` | **Swagger UI / Postman + Power BI (Windows teammate via `dw.vw_*`) + Dedicated Interactive Storytelling Frontend (`presentation/`, stack TBD with owner)** |
| [`ADR-0008`](./ADR-0008-local-container-and-ci-strategy.md) | Local Containers & Modular CI | `Accepted` | **Native `arm64` PostgreSQL 16 Docker Compose + Backend Dockerfile + Modular GitHub Actions CI** |
