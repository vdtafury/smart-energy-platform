# Live Operational Integration — Verification Handoff

> **Date:** 2026-12-03
> **Scope:** `/platform` real Spring Boot/PostgreSQL/Next.js integration. This is not a public-deployment, physical-meter, DW-chapter, or ASE-chapter completion claim.

## Verified System Path

Real authenticated Cairo JSON, Alexandria compact JSON, and Giza CSV producers submit explicitly synthetic measurements to Spring Boot. Source adapters normalize them into the canonical reading service; PostgreSQL stores canonical readings and durable accepted, duplicate-ignored, and rejected telemetry outcomes. Rules create alerts, post-commit SSE publishes authorized events, and the Next.js BFF restores encrypted sessions and persists alert lifecycle transitions.

The browser simulator remains an independent, explicitly labelled fallback. It is not used as evidence for any result below.

## Executed Backend and CI Evidence

- GitHub Actions run **47212070755** passed all Next.js, Spring Boot/PostgreSQL 16, and Python ETL/producer jobs at commit `98ec750`.
- Clean packaged-JAR startup applied Flyway **V001–V006** and passed Hibernate schema validation.
- `tests/smoke/live_backend_smoke.py` returned: `PASS: real HTTP ingestion → PostgreSQL → alert → post-commit SSE → workspace reload`.
- Required cases passed: new reading visible; exact retry does not create a second canonical reading; negative energy returns `400 REJECTED` and persists the rejected attempt; values strictly above 18 kWh trigger the threshold rule; acknowledgement/resolution survives reload; Cairo operator responses contain only site 1.
- Rejected readings are validated before entering the inner ingestion transaction, preventing rollback-only `500` responses.

## Executed Frontend Quality Gates

The current presentation tree passed:

```text
ESLint:                         PASS
TypeScript --noEmit:            PASS
Vitest:                         4 files / 15 tests PASS
Next.js production build:       PASS (all application routes generated)
```

The two added live-provider tests prove that an anonymous `{ authenticated: false }` session probe does not request the live workspace, and that a successful durable-workspace refresh is labelled `POLLING` rather than `CONNECTED`/SSE while SSE is unavailable.

## Executed Real-Browser Evidence

Headless Chromium 158 loaded both the development application and the optimized `next build` / `next start` production server, authenticated through the real BFF, and used the packaged Spring JAR and PostgreSQL. The complete clean and resilience suites passed against production on port 3001. This was browser interaction, not an HTTP-only or mocked-DOM test.

### Desktop — 1440 × 1000

- Overview, Live Readings, and Alerts rendered without document-level horizontal overflow.
- Login opened the real connection dialog and loaded the persisted workspace.
- The readings table rendered durable producer events delivered through the same-origin SSE proxy.
- The clean desktop/mobile live flow completed with no browser page errors or console errors.

### Transport and Session Resilience

- **Pause:** closed the display subscription and preserved an unchanged visible snapshot while producers continued externally.
- **Resume:** opened SSE and a newly persisted producer event appeared.
- **Forced SSE failure:** aborted the browser stream request; after the 15-second fallback interval the workspace refreshed and the UI explicitly displayed `Polling fallback is running` and `POLLING · 15S FALLBACK`. It did not claim SSE was running.
- **Recovery:** after removing the forced failure, native `EventSource` reconnected and the UI returned to `Live SSE feed is running` / `SSE · POST-COMMIT`.
- **Reload:** the encrypted HttpOnly session restored user `admin`; durable events loaded and SSE reconnected.

### Persisted Alert Lifecycle

- In the final production-browser run, alert `ALT-E3EDE647` was acknowledged and resolved through actual browser buttons and authenticated BFF requests.
- After a full page reload and live-session restoration, the same alert was still `RESOLVED`.

### Mobile — 390 × 844

- The navigation drawer opened fully to `x = 0` and closed fully outside the viewport.
- The closed workspace had no document-level horizontal overflow (`390 / 390`). The data table retains its own intentional horizontal scrolling region.
- Desktop/mobile screenshots were inspected. The small Next.js development indicator visible in local screenshots is development tooling, not production application UI.

### Server-Enforced Site Isolation

- A separate real-browser session authenticated as `cairo_operator` and rendered exactly one site card.
- Alexandria was absent; this agrees with the backend authorization tests and is not the simulator's Role Preview.

## Fixes Resulting From Browser QA

1. Added `127.0.0.1` and `localhost` to Next.js `allowedDevOrigins`; blocked dev resources had prevented hydration and all client interactions in local browser QA.
2. Changed anonymous session probing to return `200 { authenticated: false }`, and made the provider inspect that body before requesting a workspace. Normal signed-out use no longer emits an expected `401` console error.
3. Added an explicit `POLLING` transport state. Polling success can no longer be mislabeled as a healthy SSE connection; Pause/Resume remains independent of transport health.
4. Changed live overview labels from “demo window” to “live snapshot” and distinguished the illustrative hourly chart from the persisted telemetry stream.

## Boundaries and Next Gates

- **Not yet verified:** public Vercel → hosted Spring/PostgreSQL topology, public HTTPS, serverless SSE execution/idle limits, production uptime, physical meters, or external online feeds.
- Deploy Next.js and Spring/PostgreSQL separately with strong secrets; verify the public path before applying any public `LIVE` claim. Polling remains the fallback, not proof of public SSE support.
- Optional V006 lineage columns are available to the later DW chapter but are not yet consumed by its ETL transformations.
- Proceed to independent DW and ASE chapters only after the deployment gate is addressed.
