# Smart Energy Experience Map

> **Status:** `OPERATIONAL PLATFORM + INDEPENDENT DW CHAPTERS IMPLEMENTED — ASE CHAPTERS PLANNED`
>
> **Requirements:** `TR-002`, `ASE-18`, `DW-12`
>
> **Architecture:** [`ADR-0009`](../docs/architecture/decisions/ADR-0009-independent-product-and-course-experiences.md) and [`ADR-0010`](../docs/architecture/decisions/ADR-0010-simulation-first-multi-source-streaming.md)

## 1. Non-Negotiable Separation

The website has three independent destinations. The home page is only a launcher; it is not a combined course presentation.

| Destination | Purpose | Current State |
| :--- | :--- | :--- |
| `/platform` | Functional core product | Five screens with a locally verified authenticated Spring/PostgreSQL/SSE vertical slice; measurements remain synthetic and public deployment is pending. |
| `/data-warehouse` | Independent DW presentation | Overview plus eight implemented chapter routes with executed PostgreSQL/OLAP evidence and interactive explorers. |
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
- No physical meters or external online measurement feed; generated source measurements remain synthetic.
- No public deployment or public SSE acceptance. Local/CI HTTP, PostgreSQL, authentication, durable lifecycle, and SSE verification are not public-hosting proof.
- Native browser `EventSource` does not send Basic Authorization directly; the same-origin encrypted-session BFF proxy is required.

## 3. Data Warehouse Presentation — Implemented Independent Chapters

| Route | Implemented chapter and evidence |
| :--- | :--- |
| `/data-warehouse/sources` | Heterogeneous sources, layered architecture, OLTP/OLAP boundary, and source-to-canonical field explorer. |
| `/data-warehouse/ingestion` | Explicit operational-stream versus historian-batch paths, canonical identity/time/units, and staging contracts. |
| `/data-warehouse/quality` | Executed rejection rules, 45-row quarantine breakdown, and zero-silent-drop reconciliation. |
| `/data-warehouse/etl` | Watermark, transaction, idempotent same-batch replay, reconciliation function, and actual before/after counts. |
| `/data-warehouse/model` | Declared 15-minute fact grain, interactive six-dimension star, measure semantics, and index trade-offs. |
| `/data-warehouse/olap` | Roll-up, drill-down, slice, dice, and pivot over executed result snapshots with filtering and visible-row CSV export. |
| `/data-warehouse/analytics` | SQL-backed management KPIs, hourly/site/equipment analysis, decision insights, and explicit Power BI-pending status. |
| `/data-warehouse/lectures` | Searchable DW-01–DW-13 lecture/application/artifact/evidence map, verified assignment tasks, and oral-defense checklist. |

The UI labels its values as a static executed PostgreSQL snapshot, not a live browser feed. Lecture citations use the verified primary-course register and the later visual-verification addendum. Power BI remains pending: no `.pbix`, Service publication, or Power BI screenshot is claimed.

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
