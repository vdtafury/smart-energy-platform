# Smart Energy Experience Map

> **Status:** `CORE PLATFORM WORKSPACE IMPLEMENTED — COURSE CHAPTERS PLANNED`
>
> **Requirements:** `TR-002`, `ASE-18`, `DW-12`
>
> **Architecture:** [`ADR-0009`](../docs/architecture/decisions/ADR-0009-independent-product-and-course-experiences.md) and [`ADR-0010`](../docs/architecture/decisions/ADR-0010-simulation-first-multi-source-streaming.md)

## 1. Non-Negotiable Separation

The website has three independent destinations. The home page is only a launcher; it is not a combined course presentation.

| Destination | Purpose | Current State |
| :--- | :--- | :--- |
| `/platform` | Functional core product | Five screens implemented and locally verified with synthetic browser state. |
| `/data-warehouse` | Independent DW presentation | Separate cover route; chapter implementation planned. |
| `/software-engineering` | Independent ASE presentation | Separate cover route; chapter implementation planned. |

Shared branding does not imply shared presentation navigation, chapters, or pacing.

## 2. Core Platform — Implemented Scope

### Overview
- Current load, accepted energy, open alerts, and accepted-event rate.
- Synthetic aggregate profile, site comparison, source health, and latest events.

### Sites & Assets
- Three canonical sites, ten equipment units, and ten smart meters from the repository fixture.
- Site selection, search, asset registry, and source ownership.
- Admin/all-sites and Cairo-operator/site-1 preview scopes.

### Multi-Source Live Readings
- Cairo HTTPS/JSON, Alexandria edge JSON, and Giza SCADA/CSV simulated streaming adapters.
- Legacy historian represented honestly as batch, not streaming.
- Source-field normalization examples and one canonical event table.
- Deterministic accepted, duplicate-retry, and negative-rejected events.
- Pause/resume, speed controls, source/result filters, and CSV export.
- Automatic threshold alerts above 18 kWh.

### Alerts
- Open, acknowledged, and resolved filters and metrics.
- Functional acknowledge/resolve actions with valid lifecycle transitions.
- Site-scoped visibility through the same role preview.

### Analytics
- Accepted-event energy and estimated cost.
- Canonical peak/off-peak tariff calculations.
- Site, source, and equipment comparisons plus source-data export.

### Explicit Non-Claims
- No live Spring Boot connection.
- No external online API connection.
- No real authentication; role selection is a preview.
- No persistence across reloads.
- No claim that current migrations already store every demonstrated source-lineage field.

## 3. Data Warehouse Presentation — Planned Independent Chapters

1. Business questions, diverse sources, and source-to-target mapping.
2. Staging, normalization, quality rules, and quarantine.
3. Fact grain, six conformed dimensions, and the star schema.
4. Watermarks, idempotent reruns, and reconciliation.
5. OLAP operations, managerial insights, and Power BI evidence.

Each chapter requires verified lecture citations and an explicit distinction between current implementation, simulation, and planned live integration.

## 4. Advanced Software Engineering Presentation — Planned Independent Chapters

1. Stakeholders and the four-type requirements model.
2. Balanced DFDs, use cases, UML classes, and sequence diagrams.
3. Modular architecture and object-oriented design patterns.
4. Idempotent ingestion, alert states, and site-level security.
5. EP/BVA, state-transition testing, CI, and quality gates.

This track must not navigate into or reuse the DW presentation's chapter flow.

## 5. Verification Contract

For every implemented slice:

- Run `npm run check` and dependency audit.
- Test meaningful behavior, not only component rendering.
- Verify all public routes with runtime HTTP smoke checks.
- Keep simulated/live/planned states visible in the UI.
- Record exact evidence and remaining gaps in a dated handoff.
