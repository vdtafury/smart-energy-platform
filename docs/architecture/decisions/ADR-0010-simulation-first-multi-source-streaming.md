# ADR-0010: Simulation-First Multi-Source Streaming

- **Status:** `Accepted — Simulator Retained as Fallback; Live Integration Implemented in ADR-0011`
- **Date:** 2026-12-03
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `FR-002`, `FR-003`, `FR-010`, `TR-002`

## 1. Context

The product presentation must demonstrate streaming telemetry arriving from multiple locations and heterogeneous source formats, then normalized for operational monitoring and analytics. It must also remain reliable during a university presentation and honest about which integrations are actually live.

## 2. Considered Alternatives

### Option A — Kafka, Event Brokers, and Additional Microservices
- **Decision:** Rejected for the current academic scope. It adds deployment and operational complexity without a demonstrated requirement, conflicting with the curriculum-first anti-overengineering rule.

### Option B — Direct Browser Calls to Public Online APIs
- **Decision:** Rejected as the default presentation path. Public endpoints introduce availability, CORS, credential, schema-stability, and network risks. An online connector may be added later as an explicitly identified optional source.

### Option C — Source Adapters + Canonical Readings + Deterministic Browser Stream
- **Decision:** Accepted for the current milestone. A deterministic simulator exercises the same operational behaviors while making its simulated status visible.

## 3. Accepted Decision

### Source Model

The demo exposes three simulated streaming adapters and one explicitly batch source:

| Source | Simulated Input | Normalization Example | Mode |
| :--- | :--- | :--- | :--- |
| Cairo Smart Meter Gateway | HTTPS / JSON | `energy_kwh → energyKwh` | Streaming |
| Alexandria Edge Buffer | Edge buffer / compact JSON | `kwh → energyKwh` | Streaming |
| Giza SCADA Adapter | SCADA / CSV adapter | `consumption → energyKwh` | Streaming |
| Legacy Historian | CSV file | `kwh_value → energyKwh` | Batch, not live |

All streamed events normalize to meter, site, equipment, UTC timestamp, energy, power, voltage, current, source, and processing result.

### Demonstrated Behaviors

- Accelerated 15-minute telemetry cycles emitted every 2.6 seconds at 1× speed.
- Pause/resume and 1×/2×/4× controls.
- Natural-key retry events marked `DUPLICATE_IGNORED` without duplicate analytics.
- Negative measurements marked `REJECTED`.
- Accepted readings above 18 kWh create open threshold alerts.
- Source/site filters, role-scoped visibility, CSV export, and accepted-event analytics.
- Explicit `SIMULATED STREAM` labels and no claim of external connectivity.

### Live Integration Implemented by ADR-0011

- Retain the existing Spring Boot HTTPS ingestion API for near-real-time meter events; Kafka is not required for this scale.
- Introduce source connectors behind one canonical server-side ingestion contract rather than letting each provider mutate business rules.
- If a live browser feed is required, prefer Server-Sent Events for one-way broadcast unless a separate bidirectional requirement justifies WebSockets.
- Preserve source identity, external event identity, raw-payload lineage, and processing outcome for subsequent DW source integration.
- Any changes to the current REST or `op.*` / `dw.*` contracts require contract review and executed backend/database verification before being described as implemented.

## 4. Consequences

- **Positive:** The presentation can reliably demonstrate multi-source streaming, normalization, duplicates, rejection, alerts, and analytics without external network dependency or excessive infrastructure.
- **Trade-off:** The fallback stream is a browser simulation, not proof of live backend streaming or online-source connectivity. The separate ADR-0011 path provides verified backend/SSE integration with synthetic producers.
- **DW Boundary:** The current implementation demonstrates the source-normalization story in the product UI. It does not claim that the existing database migrations already persist every source-lineage field or that multi-source ETL integration tests have run.
- **Reduced Motion:** Automatic streaming is disabled when the user's reduced-motion preference is active; manual review remains available.
