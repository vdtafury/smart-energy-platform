# Architecture Decision Records (ADR) Index

> **Status:** ADR-0001–ADR-0006 and ADR-0008 were ratified on `2026-12-02`. On `2026-12-03`, the owner approved independent product/course experiences (`ADR-0009`), a simulation fallback (`ADR-0010`), and a real operational integration vertical slice (`ADR-0011`, verified in CI run `47212070755`).

---

## ADR Register

| ADR ID | Decision Topic | Status | Summary of Accepted Choice |
| :--- | :--- | :--- | :--- |
| [`ADR-0001`](./ADR-0001-modular-monolith-architecture.md) | Operational Application Architecture | `Accepted` | **Modular Monolith** (`site`, `equipment`, `meter`, `ingestion`, `rules`, `alerts`, `security`) |
| [`ADR-0002`](./ADR-0002-java-and-spring-boot-baseline.md) | Backend Runtime & Framework | `Accepted` | **Java 21 LTS + Spring Boot 3.4.5 + Maven** |
| [`ADR-0003`](./ADR-0003-sql-server-and-schema-separation.md) | Database Engine & Schema Separation | `Accepted` | **PostgreSQL 16 (native `arm64`)** — single DB (`smart_energy_platform`), strict `op.*` & `dw.*` schemas + least-privilege roles + **6-Dim Star Schema including `dim_tariff` & `cost_amount_egp` (15-minute synthetic grain; declared source intervals for measured archives)** |
| [`ADR-0004`](./ADR-0004-database-migration-strategy.md) | Database Schema Versioning & Migrations | `Accepted` | **Flyway versioned plain-SQL migrations** (`V001`..`V008`) + Hibernate `ddl-auto=validate` |
| [`ADR-0005`](./ADR-0005-python-batch-etl-and-quality-gate.md) | ETL Architecture & Data Quality Control Plane | `Accepted` | **Python batch ETL** + set-based PostgreSQL load, `dw.quarantine`, `dw.etl_watermarks`, `dw.reconciliation_runs` |
| [`ADR-0006`](./ADR-0006-authentication-and-site-isolation.md) | Authentication, RBAC & Site Isolation | `Accepted` | **Spring Security Stateless HTTP Basic + BCrypt + centralized `SiteAccessAuthorizationService`** (`ADMIN`, `SITE_USER`) |
| [`ADR-0007`](./ADR-0007-presentation-and-bi-strategy.md) | Presentation & BI Strategy | `Superseded by ADR-0009` | Next.js stack and evidence rules retained; combined-story structure superseded by independent product/course routes. |
| [`ADR-0008`](./ADR-0008-local-container-and-ci-strategy.md) | Local Containers & Modular CI | `Accepted` | **Native `arm64` PostgreSQL 16 Docker Compose + Backend Dockerfile + Modular GitHub Actions CI** |
| [`ADR-0009`](./ADR-0009-independent-product-and-course-experiences.md) | Product & Course Experience Separation | `Accepted` | **One Next.js app with independent `/platform`, `/data-warehouse`, and `/software-engineering` route hierarchies; home is a launcher only** |
| [`ADR-0010`](./ADR-0010-simulation-first-multi-source-streaming.md) | Multi-Source Streaming Strategy | `Accepted — Simulator Retained as Fallback` | **Three simulated streaming adapters + one batch source, canonical readings, deterministic retries/rejections/alerts, no Kafka or unverified online claims** |
| [`ADR-0011`](./ADR-0011-live-operational-integration.md) | Live Multi-Source Operational Integration | `Accepted — End-to-End Verified` | **Durable source outcomes, real Spring/PostgreSQL/SSE path, and authenticated Next.js BFF** |
