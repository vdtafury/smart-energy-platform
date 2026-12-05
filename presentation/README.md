# Smart Energy Platform & Independent Course Experiences

> **Status:** `CORE PLATFORM + INDEPENDENT DW & ASE PRESENTATIONS LOCALLY VERIFIED`
>
> **Scope:** Five product screens, eight independent DW chapters, five independent ASE chapters, deterministic simulation fallback, authenticated Spring Boot/PostgreSQL integration, durable multi-source outcomes, SSE, executed PostgreSQL/OLAP snapshot evidence, and an authored Power BI PBIP source project. Power BI Desktop refresh/.pbix/screenshots/Service publication and public deployment remain externally unverified; NFR-001 and stakeholder sign-off remain unverified.

This Next.js application hosts three separate destinations under one visual identity:

- **`/platform`** — the core Smart Energy product workspace.
- **`/data-warehouse`** — an independent Data Warehouse presentation.
- **`/software-engineering`** — an independent Advanced Software Engineering presentation.

The home page is a launcher only.
Visual authority is [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md): one neutral canvas, one jade signal colour, frosted surfaces, and a distinct motion language per idea (rail, ledger, spine, orbit) so no two neighbouring chapters animate the same way. Guides for delivery live in [`../docs/delivery`](../docs/delivery): fastest deployment, database demo, and the page-by-page talk track.
 See [`STORYBOARD.md`](./STORYBOARD.md), [`ADR-0009`](../docs/architecture/decisions/ADR-0009-independent-product-and-course-experiences.md), and [`ADR-0011`](../docs/architecture/decisions/ADR-0011-live-operational-integration.md).

## Core Product Screens

| Route | Functionality |
| :--- | :--- |
| `/platform` | Operational KPIs, load profile, site comparison, source health, and latest normalized events. |
| `/platform/sites` | Searchable site registry, selectable site cards, and equipment/meter details. |
| `/platform/readings` | Multi-source events, normalization, display controls, filters, durable outcomes, SSE, and CSV export. |
| `/platform/alerts` | Filterable alert queue with authenticated acknowledgement and resolution in live mode. |
| `/platform/analytics` | Accepted-event energy/cost, peak tariff mix, source/site/equipment comparisons, and export. |

## Independent Data Warehouse Presentation

The `/data-warehouse` destination has its own shell and eight-chapter navigation: sources, ingestion, quality, incremental ETL, dimensional model, OLAP, BI/decisions, and lecture/evidence mapping. Its interactive source mapping, star schema, OLAP filtering/CSV export, and management dashboard use the executed snapshot documented in [`../docs/handoffs/2026-12-03-data-warehouse-implementation.md`](../docs/handoffs/2026-12-03-data-warehouse-implementation.md).

This is deliberately labeled **static executed PostgreSQL evidence**, not a live browser SQL feed. Readings are synthetic. The editable PBIP/PBIR/TMDL source is present at `data-platform/analytics/powerbi/SmartEnergy.pbip` with static and SQL acceptance gates, but Power BI Desktop open/refresh/render, `.pbix`, screenshots, and Service publication remain unverified. The DW route does not reuse the ASE presentation's navigation or pacing.

## Independent Advanced Software Engineering Presentation

The `/software-engineering` destination has its own shell, five chapter routes and guided narratives:

| Route | Interactive and evidence scope |
| :--- | :--- |
| `/software-engineering/requirements` | Five requirement classifications, 25 stable requirements, filters/search, acceptance criteria, artifacts and explicit implemented/executed/open statuses. |
| `/software-engineering/modeling` | Context/Level-0 DFDs with six-flow balancing, selectable UML classes and an eight-message sequence. |
| `/software-engineering/architecture` | Responsibility layers, dependency direction, four concrete design patterns and OO principle evidence. |
| `/software-engineering/behavior` | Ingestion outcomes, legal/illegal alert transitions, site authorization decisions and threat/simulation boundaries. |
| `/software-engineering/verification` | Test-suite map, strict threshold EP/BVA explorer, four-job CI baseline and open verification scope. |

The behavior and BVA labs are explicitly labelled **local teaching models**, not API calls or browser-executed JUnit. Their canonical backend test paths and executed CI evidence remain visible. ASE navigation and content do not depend on the DW route. See the [ASE completion handoff](../docs/handoffs/2026-12-03-ase-completion.md).

## Two Explicit Data Modes

### Simulation — Default, No Services Required

Three deterministic streaming adapters plus one batch historian emit accelerated synthetic events in browser memory. Admin/Cairo role selection is only a **Role Preview**. Alert changes reset on reload. Reduced-motion preferences disable automatic simulated streaming.

### Live API — Real Backend and Persistence

Select **Connect live API** in the platform top bar and authenticate with a provisioned Spring user.

- Next.js validates credentials through `GET /api/v1/auth/me`; Spring Security performs BCrypt authentication and site authorization.
- `GET /api/v1/workspace` loads the authorized sites, equipment, meters, sources, latest durable events, and alerts.
- Synthetic producers submit Cairo JSON, Alexandria compact JSON, and Giza SCADA CSV. The measured-archive producer additionally submits UCI Sceaux JSON, Low Carbon London CSV, and Ausgrid NSW compact JSON. **HTTP transport, normalization, persistence, rules, alerts, authorization, and SSE are real; each measurement origin is labelled.**
- Every accepted, duplicate-ignored, and rejected attempt is stored in `op.telemetry_events`. Canonical readings retain `(meter_id, reading_timestamp_utc)` uniqueness.
- SSE publishes only after transaction commit. `EventSource` reconnects automatically; polling uses the durable workspace when SSE is unhealthy and is explicitly labelled `POLLING`, never as a healthy SSE stream.
- Live Pause/Resume controls the display subscription only, not external producers or database ingestion.
- Acknowledge/Resolve calls the API and persists in PostgreSQL. Reloading verifies the stored state.
- Live mode is labelled **`LIVE API · REAL ARCHIVE + SYNTHETIC`**. Source cards expose provenance, licence, original time zone, observation period, and derivations. Historical archive replay is not presented as physical-meter or current utility-feed evidence. See the [real measured-data guide](../docs/data/REAL_MEASURED_DATA.md).

## BFF Configuration

The browser calls only same-origin `/api/session` and `/api/backend/*` handlers. Spring's internal URL and Basic credentials are used server-side.

Set these variables in an ignored `presentation/.env.local` or deployment environment:

```dotenv
SPRING_API_URL=http://127.0.0.1:8080
SESSION_SECRET=CHANGE_ME_GENERATE_AT_LEAST_32_RANDOM_CHARACTERS
```

`SESSION_SECRET` encrypts the eight-hour AES-256-GCM HttpOnly SameSite=Strict session cookie. Passwords are never written to Local Storage. Public deployment requires HTTPS and strong secret management. If the backend or configuration is unavailable, the explicitly labelled simulator remains usable.

## Run the Full Local Path

Prerequisites: Node.js 22, Java 21, PostgreSQL 16 with migrations V001–V008 applied.

```bash
# 1. Start Spring Boot on port 8080 with demo users explicitly enabled.
cd backend
APP_SEED_DEMO_USERS=true \
APP_ADMIN_PASSWORD='YOUR_LOCAL_ADMIN_PASSWORD' \
APP_SITE_USER_PASSWORD='YOUR_LOCAL_SITE_USER_PASSWORD' \
mvn spring-boot:run

# 2. Start the website in another terminal.
cd presentation
npm ci
npm run dev

# 3. Start real heterogeneous producers in another terminal.
cd ..
SMART_ENERGY_API_URL=http://127.0.0.1:8080 \
SMART_ENERGY_USERNAME=admin \
SMART_ENERGY_PASSWORD='YOUR_LOCAL_ADMIN_PASSWORD' \
python3 tools/producers/stream_producer.py --interval 2.6
```

Use `--count 12` for a bounded synthetic demonstration and `--source cairo-https`, `alex-edge`, or `giza-scada` to run one adapter.

For finite concurrent replay of 3,456 real archived measurement events across 26 additional meters:

```bash
SMART_ENERGY_BASE_URL=http://127.0.0.1:8080 \
SMART_ENERGY_USERNAME=admin \
SMART_ENERGY_PASSWORD='YOUR_LOCAL_ADMIN_PASSWORD' \
python3 tools/producers/real_data_producer.py --verify-replay --audit-json /tmp/real-replay.json
```

The frontend renders unmeasured power/voltage/current as “not measured,” never zero. EGP cost analytics apply only to the synthetic Egyptian sites; foreign archive costs remain unestimated.

## Verify

```bash
cd presentation
npm run check
npm audit --audit-level=high

cd ..
python3 tools/producers/test_stream_producer.py
python3 tools/producers/test_real_data_producer.py
python3 data-platform/etl/tests/test_real_archive_transform.py
```

`npm run check` executes ESLint, strict TypeScript, **10 test files / 44 tests**, and a production build of **24 routes**. Tests cover simulation behavior, live DTO/session/SSE handling, DW evidence/OLAP behavior, the unified presentation deck/guided flow, ASE requirement/model integrity, state transitions, site authorization and EP/BVA boundaries.

Pre-ASE GitHub Actions baseline **47399848291** passed all four jobs, including clean PostgreSQL 16 migrations, JUnit/MockMvc integration, packaged JAR and production-container HTTP → PostgreSQL → alert → post-commit SSE → workspace-reload smoke, synthetic double ETL and measured-archive lineage. The current revision's own Actions result is authoritative; the ASE handoff distinguishes local checks from that external run.

Real Chromium QA additionally passed Pause/Resume, forced SSE failure with visibly labelled polling, SSE recovery, encrypted-session restore, persisted acknowledgement/resolution after reload, 390px mobile navigation, and Cairo-only operator scope. See the [executed integration evidence](../docs/handoffs/2026-12-03-live-operational-integration.md).

## Vercel

Set **Root Directory** to `presentation`. Configure `SPRING_API_URL` and `SESSION_SECRET`, and deploy Spring Boot/PostgreSQL separately. No public deployment has yet been executed. The recommended Render + Managed PostgreSQL path, production image, and acceptance checklist are in the [public deployment guide](../docs/development/PUBLIC_DEPLOYMENT.md).

**SSE deployment warning:** serverless function execution/streaming limits and idle timeouts must be tested on the chosen Vercel/backend topology. A successful local/CI SSE test is not proof that Vercel will keep the stream open. Polling remains the fallback; do not label the deployed stream live until that path passes.

## Structure

- `app/platform/` — independent core product routes and layout.
- `app/api/` — same-origin live session and backend proxy handlers.
- `app/data-warehouse/` — independent DW overview and eight chapters.
- `app/software-engineering/` — independent ASE overview and five chapters.
- `components/platform/` — shell, dual-mode provider, connection controls, charts, and UI primitives.
- `content/platform.ts` — deterministic simulator and shared frontend domain types.
- `content/ase.ts` and `content/ase-flow-stories.ts` — ASE chapters, requirements, design/verification evidence and independent guided narratives.
- `components/ase/` — ASE shell and requirement/model/architecture/behavior/verification explorers.
- `lib/live-api.ts` — backend DTO mapping and live client functions.
- `lib/server/live-session.ts` — server-only encrypted session and Basic-auth forwarding.
- `tests/` — simulation and live-workspace behavior tests.
