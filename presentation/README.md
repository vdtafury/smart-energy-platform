# Smart Energy Platform & Independent Course Experiences

> **Status:** `CORE PLATFORM WORKSPACE IMPLEMENTED & LOCALLY VERIFIED`
>
> **Scope:** Five functional product screens, simulated multi-source streaming, independent DW/ASE cover routes, tests, and production build. Course presentation chapters and live integrations are planned.

This Next.js application hosts three separate destinations under one visual identity:

- **`/platform`** — the core Smart Energy product workspace.
- **`/data-warehouse`** — an independent Data Warehouse presentation.
- **`/software-engineering`** — an independent Advanced Software Engineering presentation.

The home page is a launcher only. See [`STORYBOARD.md`](./STORYBOARD.md), [`ADR-0009`](../docs/architecture/decisions/ADR-0009-independent-product-and-course-experiences.md), and [`ADR-0010`](../docs/architecture/decisions/ADR-0010-simulation-first-multi-source-streaming.md).

## Core Product Screens

| Route | Functionality |
| :--- | :--- |
| `/platform` | Operational KPIs, load profile, site comparison, source health, and latest normalized events. |
| `/platform/sites` | Searchable site registry, selectable site cards, and equipment/meter details. |
| `/platform/readings` | Simulated multi-source streaming, normalization, pause/resume, speed controls, filters, duplicate/rejected outcomes, and CSV export. |
| `/platform/alerts` | Filterable alert queue with functional acknowledgement and resolution transitions. |
| `/platform/analytics` | Accepted-event energy/cost, peak tariff mix, source/site/equipment comparisons, and export. |

The platform provides an **Admin / Cairo Operator role preview**. It filters the visible site scope but is not real authentication. All demo state is in memory and resets on reload.

## Multi-Source Streaming

Three deterministic streaming adapters represent HTTPS/JSON, edge-buffer JSON, and SCADA/CSV inputs. A fourth historian source is explicitly batch-only. The simulator normalizes different source field names into one reading model, emits accelerated 15-minute events, demonstrates natural-key retries and negative-measurement rejection, and creates threshold alerts above 18 kWh.

**The stream is simulated in the browser. No online API or Spring Boot backend is connected.** Automatic streaming respects reduced-motion preferences.

## Stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS 4 with custom design tokens and responsive platform styling
- Motion for interaction and reduced-motion support
- Custom SVG/CSS visualizations and Lucide icons
- Locally bundled Manrope and Instrument Serif fonts
- Vitest + Testing Library

## Run Locally

Requires Node.js 22 or a compatible version supported by the installed Next.js release.

```bash
npm ci
npm run dev
```

The development server binds to `0.0.0.0:3000`.

## Verify

```bash
npm run check
npm audit --audit-level=high
```

`npm run check` executes ESLint, strict TypeScript, Vitest behavior/content tests, and a production Next.js build. Individual commands are available as `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build`.

## Vercel

For a repository-level Vercel project, set **Root Directory** to `presentation`. Use the default Next.js build settings (`npm run build`); no environment variables are required for the simulated workspace. Preview and production deployment have not yet been executed from this workspace.

## Structure

- `app/platform/` — independent core product routes and layout.
- `app/data-warehouse/` — independent DW cover and future chapter hierarchy.
- `app/software-engineering/` — independent ASE cover and future chapter hierarchy.
- `components/platform/` — application shell, state, source cards, visualizations, and UI primitives.
- `content/platform.ts` — canonical synthetic sites/meters, deterministic stream, alert transitions, and export.
- `tests/` — source normalization, retries, rejection, alert transitions, streaming controls, filters, and role-scope tests.
