# ADR-0011: Live Multi-Source Operational Integration

- **Status:** `Accepted — Local, Real-Browser, and CI Verified; Public Deployment Pending`
- **Date:** 2026-12-03
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `FR-002`, `FR-003`, `FR-004`, `FR-005`, `FR-006`, `FR-007`, `FR-010`, `TR-002`
- **Supersedes:** The live-integration deferral in ADR-0010; the independent simulator remains supported.

## 1. Context

The core product UI initially used a deterministic browser simulator. The owner approved a real vertical slice: heterogeneous source event → Spring Boot → PostgreSQL → alert → live UI, with durable alert transitions and actual role enforcement. The initial implementation used explicitly synthetic measurements. V008 subsequently adds real historical public meter archives through the same path; physical meters and continuously refreshed utility services remain unavailable, so replay must not be mislabelled as current device connectivity.

## 2. Decision

### Source Adapters and Durable Outcomes

Expose `POST /api/v1/sources/{sourceId}/events` for Cairo JSON and Alexandria compact JSON, with `text/csv` support for Giza SCADA. A source normalizer resolves the registered meter/site and maps provider-specific field names into the existing canonical reading service. Providers do not invoke rules or alerts directly.

Add `op.telemetry_sources` and `op.telemetry_events`. The latter stores accepted, duplicate-ignored, and rejected attempts, source identity, canonical IDs, measurements, triggered alert codes, and rejection reason. Canonical readings remain unique on `(meter_id, reading_timestamp_utc)`. Expected validation failures are checked before the inner ingestion transaction so rejected attempts can commit without a rollback-only transaction.

### Live Browser Feed

Use `GET /api/v1/sources/events/stream` for Server-Sent Events. Events publish only after transaction commit and are filtered by the subscriber's server-authorized sites. Heartbeats and `EventSource` reconnection are supported; the UI polls the durable workspace when SSE is unhealthy. Pause/resume in live mode controls only the display subscription, never producers or ingestion.

### Workspace and Authentication

- `GET /api/v1/workspace` returns one authorized operational bootstrap: user, sites, equipment, meters, sources, recent outcomes, and alerts. It performs no OLAP and never accesses `dw.*`.
- `GET /api/v1/auth/me` validates the existing HTTP Basic + BCrypt identity and returns role/site scope.
- Next.js exposes same-origin `/api/session` and `/api/backend/*` route handlers. The BFF validates credentials with Spring Security and forwards Basic authorization server-side.
- The password is not stored in Local Storage or exposed to browser JavaScript. An AES-256-GCM encrypted, HttpOnly, SameSite=Strict, eight-hour cookie carries the session; `SESSION_SECRET` is mandatory. HTTPS and a strong secret are mandatory for public deployment.

### Producers and Honest Mode Labels

Standard-library Python producers emit synthetic Cairo JSON, Alexandria compact JSON, and Giza CSV through real authenticated HTTP. V008 adds finite concurrent replay of real UCI Sceaux, Low Carbon London, and Ausgrid NSW measurements with stable event IDs, original observation timestamps, checksum-pinned raw subsets, source provenance, licences, and explicit derivations. `LIVE API · REAL ARCHIVE + SYNTHETIC` describes the mixed state. The deterministic browser simulator remains a separate fallback and is never relabelled as live; archived replay is never relabelled as a physical connection.

## 3. Alternatives Rejected

- **Kafka/WebSockets/microservices:** unnecessary operational complexity for this scale and one-way feed.
- **Direct browser-to-Spring calls:** complicates CORS/credential handling and exposes internal service addresses.
- **JWT replacement:** not required by the owner-approved ADR-0006; existing Basic + BCrypt is retained and protected by the BFF/HTTPS boundary.
- **H2-only verification:** not equivalent evidence for PostgreSQL migrations, uniqueness, or transaction behavior.

## 4. Executed Verification

- Clean Flyway migration through V006 on PostgreSQL 16 passed locally and in GitHub Actions run `47212070755`.
- JUnit plus full PostgreSQL integration covers three payload shapes, alert creation, exact duplicate, negative rejection, persisted lifecycle, and site isolation.
- The packaged Spring Boot JAR smoke test proves real HTTP → PostgreSQL → alert → post-commit SSE → workspace reload.
- Frontend tests cover live DTO mapping, anonymous session probing, BFF session transitions, SSE updates, disconnection, explicit polling state, simulation fallback, and error propagation.
- Real Chromium QA covers desktop/mobile rendering, Pause/Resume, forced SSE failure and labelled polling fallback, SSE recovery, encrypted-session restore, durable alert transitions after reload, and Cairo-only operator scope.

See `docs/handoffs/2026-12-03-live-operational-integration.md` for the executed evidence and remaining public-deployment boundary.

## 5. Consequences

- Real persistence and authorization are demonstrated without external online dependencies.
- The original producers generate synthetic measurements; V008 replay uses real historical measurements but does not connect physical or continuously refreshed online meters.
- Optional voltage/current/power remain null when the source did not measure them. Household-scale alert thresholds are configured per meter; foreign archived kWh receives no invented EGP cost.
- Vercel can host the Next.js BFF, but Spring Boot and PostgreSQL require separately deployed reachable services and configured secrets. Serverless SSE timeout limits must be verified before calling a Vercel deployment live-stream capable.
- Source-lineage fields are additive to the ETL extract view. V008 ETL preserves source IDs and null channels and includes a separate real PostgreSQL export/replay/warehouse smoke gate. Full commands and provenance limits are in `docs/data/REAL_MEASURED_DATA.md`.
