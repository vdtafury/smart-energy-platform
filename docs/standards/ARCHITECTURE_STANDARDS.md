# Architecture Standards

> **Purpose:** Define structural boundaries, dependency rules, module ownership, and transaction semantics across the Operational (ASE) and Analytical (DW) domains.

---

## 1. Two-Domain Separation Rule

The platform consists of **two strictly bounded domains** connected through a controlled, contract-first integration boundary:

1. **Operational Domain (`backend/` + `op.*` schema):** Optimized for OLTP — low-latency writes, validation, idempotency, business rule evaluation, alert state transitions, and site-isolated access control.
2. **Analytical Domain (`data-platform/` + `dw.*` schema):** Optimized for OLAP — batch incremental extraction, staging, cleansing, quarantine, reconciliation, Star Schema dimensional storage, and multidimensional reporting.

**Forbidden Cross-Couplings:**
- `backend/` MUST NOT query or modify `dw.*` tables.
- `data-platform/etl/` MUST NOT write to `op.*` tables (strictly read-only extraction via approved contract views/tables).
- Analytical dashboards (Power BI / OLAP queries) MUST read exclusively from `dw.*` (specifically `dw.vw_*` views and Star Schema tables), never directly from `op.*`.

---

## 2. Backend Modular Monolith Boundaries (`backend/`)

Assuming `ADR-0001` is accepted, `backend/` follows a **Modular Monolith** structured by feature module:

```text
api (REST Controllers + Request/Response DTOs)
  -> service (Application Use Cases + Transaction Boundaries)
       -> domain (Entities, Value Objects, Rule Interfaces, State Machine)
       -> repository (Persistence Interfaces)
```

- **Dependency Direction:** Outer layers (`api`, `infrastructure/adapter`) depend inward on `service` and `domain`. Domain classes MUST remain framework-light and unit-testable without Spring context startup.
- **Cross-Module Interaction:** Modules communicate through explicit service/domain interfaces, not by reaching directly into another module's JPA repositories.
- **Pattern Discipline (ASE Module 5):** Only introduce GoF/enterprise patterns where real behavioral variation exists:
  - `Strategy` → `ConsumptionRule` implementations (`ThresholdBreachRule`, `SustainedHighConsumptionRule`).
  - `Adapter` → `NotificationSender` (`MockNotificationAdapter` decoupling notification delivery from domain logic).
  - `Repository` → Persistence abstraction.
  - `Dependency Injection` → Constructor wiring across services.

---

## 3. Transaction Boundaries

- **Ingestion + Rule Evaluation + Alert Persistence:** A valid reading persistence and its triggered alert creation MUST be atomically consistent (or cleanly separated with an explicit transactional outbox/documented boundary). Never invoke external/mock notification side effects before the alert is durably persisted.
- **Alert State Transitions:** `OPEN → ACKNOWLEDGED → RESOLVED` transitions MUST be validated inside the domain/state machine and persisted atomically (using optimistic locking or transactional update) — never stored in volatile in-memory maps.
- **ETL Batch Atomicity:** Watermark advancement (`dw.sp_UpdateWatermark`) MUST occur only after Staging, Dimension upsert, Fact load, and Quarantine insertion for that batch succeed; reconciliation (`dw.sp_RunReconciliation`) runs immediately after to verify balance.

---

## 4. Rules for Introducing or Changing Modules

- Adding a new top-level module, changing inter-module contracts, or changing database schema ownership requires following [`../architecture/ARCHITECTURE_GOVERNANCE.md`](../architecture/ARCHITECTURE_GOVERNANCE.md).
- Every architectural diagram in `docs/` MUST remain synchronized with implemented packages and schemas.
