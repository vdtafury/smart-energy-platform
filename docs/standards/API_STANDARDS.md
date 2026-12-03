# API Standards

> **Purpose:** Establish consistent REST contracts, status codes, validation, error shapes, idempotency, and OpenAPI documentation for `backend/`.

---

## 1. REST Design & Versioning

- Base URL prefix: `/api/v1/...` (explicit URL versioning protects clients and ETL/test suites from breaking changes).
- Use plural noun resources in kebab-case:
  - `/api/v1/sites`, `/api/v1/sites/{siteId}`
  - `/api/v1/equipment`, `/api/v1/equipment/{equipmentId}`
  - `/api/v1/meters`, `/api/v1/meters/{meterId}`
  - `/api/v1/readings`
  - `/api/v1/alerts`, `/api/v1/alerts/{alertId}/acknowledge`, `/api/v1/alerts/{alertId}/resolve`
  - `/api/v1/health` (or Spring Actuator `/actuator/health`)
- JSON field naming: `camelCase` with explicit unit/timezone suffixes where unambiguous (`energyKwh`, `powerW`, `voltageV`, `currentA`, `readingTimestampUtc`).

---

## 2. Standard HTTP Status Codes

| Scenario | Status Code | Notes |
| :--- | :--- | :--- |
| Successful read / update / state transition | `200 OK` | Returns resource or paginated envelope. |
| New resource created (site, meter, new reading) | `201 Created` | Includes `Location` header where appropriate. |
| Successful delete (no response body) | `204 No Content` | Or soft-deactivate returning `200 OK` per approved FR. |
| Duplicate idempotent reading retry | `200 OK` *(with `"status": "DUPLICATE_IGNORED"`)* or `409 Conflict` | Exact code finalized in `INTEGRATION_CONTRACTS.md` & `OQ-08`; must never insert a second row. |
| Validation / malformed input / negative reading | `400 Bad Request` | Includes field-level error list. |
| Missing or invalid credentials | `401 Unauthorized` | Never leak whether username or password failed. |
| Authenticated user lacks role or site permission | `403 Forbidden` | Enforced on every site-scoped endpoint (`SITE_USER`). |
| Resource not found (or hidden outside user's site scope) | `404 Not Found` | Consistent handling. |
| Illegal state transition (e.g., `RESOLVED → ACKNOWLEDGED`) | `409 Conflict` | Clear domain rule message. |
| Unhandled internal failure | `500 Internal Server Error` | Generic safe message + `correlationId` (never stack traces). |

---

## 3. Unified Error Response Contract

All `4xx`/`5xx` responses MUST return a consistent JSON error envelope (RFC 7807 compatible):
```json
{
  "timestampUtc": "2026-12-01T01:00:00Z",
  "status": 400,
  "error": "VALIDATION_ERROR",
  "message": "Energy reading validation failed.",
  "path": "/api/v1/readings",
  "correlationId": "corr-9f8a2c1d",
  "fieldErrors": [
    { "field": "energyKwh", "reason": "must be >= 0" }
  ]
}
```

---

## 4. Pagination, Filtering & Idempotency

- List endpoints (`/readings`, `/alerts`, `/equipment`) MUST support bounded pagination (`page`, `size` with safe max cap, `sort`) and explicit filtering (`siteId`, `meterId`, `status`, `fromUtc`, `toUtc`).
- **Idempotency (`FR-03`):** Reading ingestion MUST enforce uniqueness on `(meterId, readingTimestampUtc)` (plus optional `Idempotency-Key` header if approved) at **both** service and database unique-constraint levels to survive concurrent retries.

---

## 5. OpenAPI / Swagger Documentation

- Annotate controllers and DTOs with OpenAPI (`@Operation`, `@ApiResponses`, `@Schema`) so Swagger UI stays accurate automatically as code evolves.
- Maintain an exported Postman collection in `tests/` aligned with `/api/v1/` endpoints for live demonstration.
