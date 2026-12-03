# ADR-0001: Modular Monolith for the Operational Backend

- **Status:** `Accepted` (Ratified by Project Owner on `2026-12-02`)
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `ASE-08` (Software Architecture), `ASE-09` (Design Patterns), `ASE-16` (Distributed Systems Trade-offs)

---

## 1. Context

The operational domain (ASE course) requires site/equipment/meter management, reading ingestion with idempotency, rule evaluation, alert lifecycle management, and site-level access control. Legacy student work split these into three disconnected Spring Boot apps with incompatible schemas and versions.

## 2. Problem Statement

Should the operational backend be built as a single **Modular Monolith** or split into **Microservices** (e.g., separate services for Sites, Ingestion, Rules/Alerts)?

## 3. Considered Alternatives

### Option A — Modular Monolith (Recommended Proposal)
- **Description:** One Spring Boot deployable organized into strict feature packages (`site`, `equipment`, `meter`, `ingestion`, `rules`, `alerts`, `security`) communicating via clean Java service interfaces.
- **Pros:** ACID transactions across ingestion → rule evaluation → alert persistence; zero network/broker overhead on 16 GB M1 Pro laptop; trivial to debug and demonstrate live; directly matches ASE layered/modular architecture principles without over-engineering.
- **Cons / Risks:** Requires discipline (enforced via `ARCHITECTURE_STANDARDS.md`) to prevent spaghetti cross-package repository coupling.

### Option B — Microservices Architecture
- **Description:** Separate deployable services for Site Management, Ingestion, and Rules/Alerts communicating via HTTP/REST or a message broker.
- **Pros:** Independent scaling per service.
- **Cons / Risks:** Massive operational complexity (service discovery, distributed transactions, outbox/broker containers, multi-service CI/CD), heavy RAM footprint on 16 GB laptop, and **not required** by any ASE or DW syllabus artifact.

## 4. Proposed Decision

Adopt **Option A — Modular Monolith** for `backend/` with strict package boundaries and constructor-injected service interfaces.

## 5. Rationale

Prof. Dr. Farouk Ibrahim's ASE overview (`Lecture 0 - CourseOverview.pdf`, Module 3) explicitly evaluates architectural trade-offs and selecting the *appropriate* style for the problem rather than chasing hype. A Modular Monolith gives clean cohesion, low coupling, atomic operational integrity, and reliable live demo execution.

## 6. Consequences

- **Positive:** Single build, single container/process, atomic alert creation, fast integration tests.
- **Trade-offs:** Must enforce package boundaries during code review so modules stay decoupled.
- **Required Follow-Up:** Owner approval before bootstrapping `backend/`.
