# Architecture Governance & Change Management

> **Purpose:** Prevent architectural drift, inconsistent AI-generated patterns, and silent contract breakage across milestones and contributors.

---

## 1. Decision Authority Matrix

| Change Category | Autonomous Agent Action Permitted? | Required Governance Gate |
| :--- | :--- | :--- |
| Internal refactoring inside a single module (preserving public interfaces, behavior, and tests) | **Yes** | Standard PR + passing tests + DoD checklist. |
| Adding unit/integration tests or fixing confirmed defects within existing contracts | **Yes** | Standard PR + regression tests. |
| Fixing typos or syncing documentation with verified code | **Yes** | Standard PR + link check (`QG-02`). |
| Introducing a new architectural pattern (e.g., messaging, caching, microservices) | **NO — Approval Required** | Create `Proposed` ADR → architect/user review → `Accepted` before coding. |
| Selecting or changing core technologies/versions (Java, Spring Boot, DB engine, migration tool, ETL engine, BI tool) | **NO — Approval Required** | ADR proposal + Apple Silicon compatibility check + explicit approval. |
| Modifying any shared contract (REST `/api/v1/` payload/status, `op.*` columns read by ETL, `dw.*` Star Schema grain/keys/views) | **NO — Approval Required** | Update `INTEGRATION_CONTRACTS.md` proposal + impact analysis across both domains + approval. |
| Adding new third-party dependencies (`pom.xml`, `requirements.txt`, Docker images) | **NO — Approval Required** | Justify necessity, license/security check, and Apple Silicon compatibility first. |
| Marking any `Proposed` ADR as `Accepted` or modifying legacy student archives in `../` | **NO — Explicitly Forbidden** | Project owner approval only. |

---

## 2. ADR Lifecycle & Review Process

All ADRs live in [`./decisions/`](./decisions/) using [`../templates/ADR_TEMPLATE.md`](../templates/ADR_TEMPLATE.md):

```text
Proposed -> (Architect / Owner Review) -> Accepted
                                       -> Rejected (recorded with rationale)
Accepted -> (Future Superseding ADR)   -> Superseded (linked bidirectionally)
```

- Every ADR MUST document Context, Problem, Considered Alternatives (at least 2), Proposed/Accepted Decision, Rationale, Consequences, Status, and Related Requirements.
- Never silently edit an `Accepted` ADR to change history; create a new superseding ADR instead.

---

## 3. Cross-Module Dependency & Diagram Synchronization Rules

- **Dependency Control:**
  - `backend/` modules MUST depend only on approved domain/service contracts — never reach into sibling module repositories or `dw.*`.
  - `data-platform/etl/` MUST read from `op.*` exclusively through the documented operational extract contract (`INTEGRATION_CONTRACTS.md`).
- **Breaking Change Handling:**
  - REST APIs use `/api/v1/` versioning; breaking changes require a new version path or coordinated contract migration approved across backend, ETL, and tests.
  - Database schema changes are forward-only numbered migrations; breaking column renames/removals require a documented two-step transition or explicit pre-release schema reset approval.
- **Diagram Synchronization Rule:** Any PR that changes modules, endpoints, states, or tables MUST update the corresponding Mermaid/SVG diagram in `docs/` in the same PR. Stale or unlinked images (like legacy `Code_Generated_Image*.png`) are strictly forbidden.
