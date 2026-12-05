# ADR-0009: Independent Product and Course Experiences

- **Status:** `Accepted`
- **Date:** 2026-12-03
- **Deciders:** Project Owner & Engineering Architect
- **Supersedes:** The combined-story structure of [`ADR-0007`](./ADR-0007-presentation-and-bi-strategy.md)
- **Related Requirements:** `TR-002`, `ASE-18`, `DW-12`

## 1. Context

The first frontend milestone combined the product, Data Warehouse, and Advanced Software Engineering into one guided narrative. The project owner corrected that direction: two presenters need independent presentations, while the product itself must be a complete, separately navigable application.

## 2. Considered Alternatives

### Option A — One Combined Scrollable Story
- **Decision:** Rejected. It mixes the two course presentations and prevents each presenter from navigating an independent explanation.

### Option B — Three Independent Applications and Deployments
- **Decision:** Rejected. It would duplicate tooling, assets, quality gates, and deployment work without improving evaluator clarity.

### Option C — One Next.js Application with Three Independent Route Hierarchies
- **Decision:** Accepted. Shared branding and engineering infrastructure remain, while content, navigation, and presentation flows are separated.

## 3. Accepted Decision

Use one Next.js application with these independent destinations:

| Route | Purpose | Boundary |
| :--- | :--- | :--- |
| `/platform` | The core Smart Energy product | Functional application workspace with its own layout, navigation, state, and operational pages. |
| `/data-warehouse` | Data Warehouse presentation | Independent multi-page presentation and lecturer-specific flow; not embedded in the ASE presentation. |
| `/software-engineering` | Advanced Software Engineering presentation | Independent multi-page presentation and lecturer-specific flow; not embedded in the DW presentation. |
| `/` | Experience launcher | Route selection only; it must not become a combined course narrative. |

The shared code may include fonts, design tokens, low-level UI primitives, and verification tooling. It must not force shared presentation chapters or navigation state across the two courses.

## 4. Implementation Sequence

1. Build `/platform` first: overview, sites/assets, multi-source readings, alerts, and analytics.
2. Build the Data Warehouse presentation as a separate page hierarchy.
3. Build the Advanced Software Engineering presentation as a separate page hierarchy.
4. Verify each presenter can enter, navigate, and complete a presentation without depending on the other track.

## 5. Consequences

- **Positive:** Clear ownership for each presenter; a realistic product workspace; independent deep dives; one deployment and toolchain.
- **Trade-off:** Three route hierarchies require explicit navigation and content-integrity tests.
- **Current State:** The route separation and core product workspace are implemented. The DW route has an overview plus eight chapters, and the ASE route has an overview plus five independently navigable chapters. Their navigation, guided narratives, content and verification remain separate; the homepage remains a launcher only.
