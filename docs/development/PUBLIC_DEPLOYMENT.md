# Public Deployment Guide — Vercel + Render + PostgreSQL

> **Needed this week?** The short, practical route is [`../delivery/01-FAST-DEPLOY.md`](../delivery/01-FAST-DEPLOY.md) (local build, Vercel link, Docker/Render). The page-by-page demo talk track lives in [`../delivery/03-PRESENTATION-SCRIPT.md`](../delivery/03-PRESENTATION-SCRIPT.md).


> **Status:** `Deployment Prepared; Public Services Not Provisioned`
> **Recommended topology:** Next.js on Vercel → Spring Boot Docker service on Render → Render Managed PostgreSQL 16.
> **Reason for the recommendation:** one Render Blueprint can provision the long-running Java service and its database together, while Vercel remains limited to the Next.js frontend/BFF. No Kafka, extra broker, or additional application infrastructure is introduced.

This guide does **not** claim that Vercel, Render, public HTTPS, or public SSE has been deployed or verified. The owner selected “Vercel unavailable for now”; the artifacts below prepare the path without inventing service access.

## 1. Topology and Trust Boundaries

```text
Professor's browser
    │ HTTPS, same-origin /api/session + /api/backend/*
    ▼
Next.js on Vercel (presentation/ root)
    │ server-only HTTPS; Basic authorization never exposed to browser JS
    ▼
Spring Boot on Render (port 8080)
    │ PostgreSQL private connection + Flyway V001–V008
    ▼
Render Managed PostgreSQL 16

Optional archive/synthetic producers ── authenticated HTTPS JSON/CSV ──▶ Spring Boot
```

The browser simulator remains the no-services fallback. Public `LIVE API` means real HTTP/authentication/persistence only. Source cards separately distinguish synthetic telemetry from finite measured-archive replay; neither label asserts present-day physical-device connectivity. Executed local/CI evidence is recorded in [Real Measurement Evidence](../data/REAL_MEASUREMENT_EVIDENCE.md), which does not replace the public acceptance checklist below.

## 2. Production Artifacts

- `infrastructure/production/backend.Dockerfile` builds the Java 21 JAR and includes the versioned migration files inside the runtime image.
- `infrastructure/production/start-backend.sh` validates required database settings, constructs the JDBC URL from provider fields, and never logs passwords.
- `render.yaml` defines one web service and one PostgreSQL 16 database. The two demo passwords use `sync: false`, so they must be entered in Render rather than committed.
- `.dockerignore` prevents local `.env*`, dependencies, build outputs, and generated data from entering the build context.
- The Platform CI production-container gate builds this exact image and runs the real HTTP → PostgreSQL → alert → SSE smoke against it.

Review the selected Render plan and any database/worker cost in the provider dashboard before applying the Blueprint. This repository does not assert current pricing or free-tier availability.

## 3. Provision Render

1. In Render, choose **New → Blueprint** and select the intended repository/deployment branch containing `render.yaml`.
2. When prompted, set strong unique values for:
   - `APP_ADMIN_PASSWORD`
   - `APP_SITE_USER_PASSWORD`
3. Review the service/database plans, then apply the Blueprint.
4. Wait for the `smart-energy-api` deploy and `/actuator/health` check to pass. Startup creates the `op`/`dw` schemas and applies V001–V008 through Flyway; it does not require a local migration directory.
5. Confirm the public API uses HTTPS. Do not disable TLS verification or commit the generated credentials.

The Blueprint uses Render's separate `host`, `port`, `database`, `user`, and `password` properties. It deliberately avoids pasting a provider connection string with embedded credentials into a JDBC URL.

### Verify the API Before Connecting Vercel

Run from a trusted local terminal, substituting the actual hostname and secret without posting either in chat:

```bash
export API_BASE_URL='https://YOUR_API_HOST'
export SMOKE_ADMIN_PASSWORD='YOUR_RENDER_ADMIN_PASSWORD'
python3 tests/smoke/live_backend_smoke.py
```

Expected result only after actual execution:

```text
PASS: real HTTP ingestion → PostgreSQL → alert → post-commit SSE → workspace reload
```

For a bounded synthetic three-site demonstration, run the streaming producers explicitly:

```bash
export SMART_ENERGY_API_URL="$API_BASE_URL"
export SMART_ENERGY_USERNAME='admin'
export SMART_ENERGY_PASSWORD="$SMOKE_ADMIN_PASSWORD"
python3 tools/producers/stream_producer.py --interval 2.6 --count 36
```

A continuous Background Worker is optional and should only be added after reviewing its cost and operational need. It is not silently included in the Blueprint.

## 4. Connect the Next.js Project When Vercel Is Available

1. Import the repository into Vercel and set **Root Directory** to `presentation`.
2. Keep the normal Next.js install/build commands (`npm ci` and `npm run build`).
3. Add these server-only environment variables for Production and the intended Preview environments:

| Variable | Value |
| :--- | :--- |
| `SPRING_API_URL` | `https://YOUR_API_HOST` (no trailing slash required) |
| `SESSION_SECRET` | Independently generated random secret of at least 32 bytes |

Generate a session secret locally, not in chat:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

4. Deploy, then sign in through the website's **Connect live API** control using the provisioned Spring user. The Basic credential is sealed into the AES-256-GCM HttpOnly SameSite=Strict cookie; it is not a Vercel client environment variable.

## 5. Mandatory Public Acceptance Checklist

Do not mark the public path live until every applicable item has actually passed:

- [ ] Public homepage and all five `/platform` routes load over HTTPS without mixed-content or hydration errors.
- [ ] Anonymous session probe remains in explicitly labelled simulation and emits no unexpected workspace `401`.
- [ ] Admin login loads the deployed PostgreSQL sites, meters, events, and alerts.
- [ ] `cairo_operator` sees Cairo only; authorization is enforced by Spring, not Role Preview.
- [ ] A bounded producer submission creates a new durable event; an exact retry does not create a second canonical reading.
- [ ] A negative reading returns `400 REJECTED`; a value strictly above 18 kWh creates an alert.
- [ ] Acknowledge/Resolve survives a full browser reload on the public deployment.
- [ ] A real browser receives the new event through the public same-origin SSE proxy and displays `SSE · POST-COMMIT`.
- [ ] Keep the public SSE connection open beyond the selected Vercel function/idle limits and repeat the test. Local/CI SSE success is not evidence for Vercel streaming behavior.
- [ ] Force or observe an SSE interruption: the UI must say `POLLING · 15S FALLBACK`, continue durable workspace refreshes, and return to SSE only after actual reconnection.
- [ ] Pause/Resume affects only the display subscription; mobile navigation and 390px layout remain usable.

If Vercel terminates or buffers SSE, keep the honest polling fallback and report the limitation. Do not relabel polling as SSE or move Spring into a short-lived serverless function.

## 6. Operational Safety

- Rotate any credential that was ever shared or committed, then update both Render and Vercel as applicable.
- `APP_SEED_DEMO_USERS=true` exists only to provision the controlled academic demo identities. Use strong passwords; disable public signup (none exists) and never reuse a personal password.
- The managed database owner account runs the initial migrations. A separate least-privilege runtime role can be introduced after deployment without changing the API contract; do not claim that hardening before it is executed.
- Keep Render logs free of credentials and review the API health/deploy logs when startup fails.
- Public deployment remains a gate in `TD-007`. Only after it is addressed should the independent DW and ASE presentation chapters begin under the agreed sequence.
