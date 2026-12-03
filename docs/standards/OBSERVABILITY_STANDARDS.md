# Observability & Reliability Standards

> **Purpose:** Define proportionate, practical logging, health monitoring, ETL execution auditing, and failure recovery without over-engineering heavyweight observability platforms.  
> **Scope Guardrail:** Do **not** deploy Prometheus, Grafana, ELK, or Jaeger unless an explicit approved requirement justifies their operational overhead on a 16 GB local workstation.

---

## 1. Structured Logging (`FR-08`)

- **Format:** Emit structured key-value or JSON logs from both `backend/` (SLF4J + Logback) and `data-platform/etl/` (Python `logging` JSON formatter).
- **Mandatory Log Fields:**
  - `timestampUtc` (ISO-8601 UTC)
  - `level` (`INFO`, `WARN`, `ERROR`, `DEBUG`)
  - `service` (`operational-api` | `dw-etl`)
  - `correlationId` (HTTP request trace ID or ETL `batchId`)
  - `event` (machine-readable snake_case event name, e.g., `reading_ingested`, `duplicate_reading_ignored`, `alert_triggered`, `etl_batch_completed`, `row_quarantined`)
  - Relevant non-sensitive domain IDs (`siteId`, `meterId`, `alertCode`, `batchId`).
- **Privacy Rule:** Never log credentials, tokens, password hashes, or full connection strings (`SECURITY_STANDARDS.md`).

---

## 2. Correlation IDs & Request Tracing

- Every incoming HTTP request to `backend/` accepts an optional `X-Correlation-Id` header or generates a UUID if absent, stores it in SLF4J MDC, returns it in the response header and error envelope, and propagates it to `op.AlertNotifications.CorrelationId`.
- Every ETL execution generates a unique `batchId` (e.g., `ETL-20261201-001`) recorded across `dw.StgEnergyReadings`, `dw.FactEnergyConsumption`, `dw.Quarantine`, `dw.EtlWatermarks`, and `dw.ReconciliationRuns` for end-to-end lineage.

---

## 3. Application Health Checks & Pipeline Monitoring

- **Backend Health:** Expose a lightweight health endpoint (`/actuator/health` or `/api/v1/health`) reporting application liveness and SQL Server connectivity readiness.
- **ETL Run History & Data Quality Metrics:** Persist every ETL execution outcome in SQL Server governance tables:
  - `dw.EtlWatermarks` — Tracks last safely processed source timestamp/ID per pipeline.
  - `dw.Quarantine` — Records every rejected row with `BatchId`, `RejectionReasonCode`, and `RejectionDetails`.
  - `dw.ReconciliationRuns` — Captures `SourceRecordCount`, `TargetFactCount`, `QuarantineCount`, `SourceTotalKwh`, `TargetTotalKwh`, `CountDiff`, `KwhDiff`, and `Status` (`MATCHED`, `REVIEW_NEEDED`, `MISMATCH`).

---

## 4. Error Classification, Operational Alerts & Failure Recovery

| Error Category | Handling Policy | Retry / Recovery |
| :--- | :--- | :--- |
| **Client / Input Error** (`400`, invalid reading, negative kWh) | Reject immediately at API (`400`) or quarantine in ETL (`dw.Quarantine`). | **No automatic retry** (data defect requires correction). |
| **Duplicate Delivery** (`FR-03`) | Caught deterministically by unique key `(MeterId, ReadingTimestampUtc)`. | Safe idempotent retry; zero duplicate side effects. |
| **Domain Rule / State Conflict** (`409`, illegal alert transition) | Reject cleanly with domain error code. | **No automatic retry.** |
| **Transient DB / Network Failure** | Log `ERROR` with `correlationId`/`batchId`; fail transaction cleanly (rollback). | Bounded exponential backoff (max 3 attempts) for ETL batch start; safe rerun from last committed `dw.EtlWatermarks` checkpoint. |
| **Reconciliation Mismatch** (`Status = 'MISMATCH'`) | Mark batch failed for analytical publication; surface visibly on Governance Strip. | Halt watermark promotion or trigger operator investigation before dashboard refresh. |
