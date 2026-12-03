# AGENTS.md — Operational Backend Scope (`backend/`)

> Inherits all rules from [`../AGENTS.md`](../AGENTS.md). Do not duplicate root policies here; follow these backend-specific guardrails.

---

## 1. Subsystem Ownership

`backend/` owns the **Operational Domain (ASE)** of the Smart Energy Management System:
- Sites, Equipment, and Smart Meters management (`op.*` write owner).
- Timestamped energy-reading ingestion, validation, and idempotency.
- Extensible business rule engine (`Strategy` pattern) and alert lifecycle state machine (`OPEN → ACKNOWLEDGED → RESOLVED`).
- Notification abstraction (`Adapter` pattern, explicitly labeled simulated/mock in MVP).
- Authentication, Role-Based Access Control (`ADMIN`, `SITE_USER`), and site-level data isolation.
- Operational query endpoints, structured logging, health checks, and OpenAPI/Swagger documentation.

## 2. Hard Architectural Boundaries

- **NEVER** read from or write to `dw.*` (Data Warehouse) tables from `backend/`.
- **NEVER** run analytical OLAP queries (`ROLLUP`, `GROUPING SETS`, historical cross-site BI aggregations) in `backend/`.
- **NEVER** persist alert state only in process memory (`ConcurrentHashMap`); operational state must survive restarts once persistence is wired.
- **NEVER** introduce a custom Frontend CRUD SPA inside `backend/` (Swagger UI + Postman serve operational API verification).

## 3. Prerequisite ADRs Before Implementation

Before creating the Spring Boot bootstrap or business modules inside `backend/`, verify that these ADRs are `Accepted`:
- `ADR-0001` (Modular Monolith architecture & package boundaries)
- `ADR-0002` (Java & Spring Boot baseline version)
- `ADR-0003` (SQL Server & `op.*` / `dw.*` schema separation)
- `ADR-0006` (Authentication & site-level authorization)

## 4. Mandatory References

- [`../docs/standards/CODING_STANDARDS.md`](../docs/standards/CODING_STANDARDS.md) (Java / Spring Boot section)
- [`../docs/standards/API_STANDARDS.md`](../docs/standards/API_STANDARDS.md)
- [`../docs/standards/SECURITY_STANDARDS.md`](../docs/standards/SECURITY_STANDARDS.md)
- [`../docs/standards/OBSERVABILITY_STANDARDS.md`](../docs/standards/OBSERVABILITY_STANDARDS.md)
- [`../docs/standards/TESTING_STANDARDS.md`](../docs/standards/TESTING_STANDARDS.md)
- [`../docs/architecture/INTEGRATION_CONTRACTS.md`](../docs/architecture/INTEGRATION_CONTRACTS.md)
