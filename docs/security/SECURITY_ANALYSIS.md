# Security Analysis & Threat Model (ASE Deliverable #9)

> **Academic Basis:** `Lecture 0 - CourseOverview.pdf` (Module 10 Software Security, p. 10; Deliverable #9 Security Analysis, p. 18) and `Lecture 4 , 5 - Requirements Determination.pdf` / Reference Ch. 3 (**Asset, Threat, Vulnerability, Control, Exposure** & CIA Triad).

---

## 1. Security Terminology Applied to Smart Energy (Prof. Farouk Reference Ch. 3)

| Security Term | Concrete Application in Smart Energy Management System |
| :--- | :--- |
| **Assets** | Facility operational telemetry (`op.energy_readings`), site/equipment inventory, alert audit records, user credentials (`op.app_users`), and historical financial/consumption warehouse data (`dw.fact_energy_consumption`). |
| **Threats** | Unauthorized cross-site data access (IDOR), credential guessing/leakage, spoofed negative/corrupt meter injections, duplicate replay attacks inflating energy bills, and accidental analytical queries mutating operational tables. |
| **Vulnerabilities (Prevented)** | Missing object-level site ownership checks, plaintext passwords in SQL seeds, committed `.env` credentials, string-concatenated SQL, and shared `dbo.` superuser database logins. |
| **Controls (Implemented)** | Stateless Spring Security HTTP Basic + BCrypt (cost ≥ 10), centralized `SiteAccessAuthorizationService` (`403 Forbidden`), Jakarta Bean Validation + DB `CHECK`/`UNIQUE` constraints, JPA/psycopg parameterized queries, least-privilege PostgreSQL roles (`op_app_user`, `etl_user`, `bi_readonly_user`), `.gitignore` + CI secret hygiene gate (`QG-03`). |
| **Exposure** | Potential leakage of industrial facility load schedules, inflated financial cost reports, or missed high-consumption equipment alerts if controls were absent. |

---

## 2. Threat Matrix & Verification Evidence

| Threat ID | CIA Pillar | Attack / Abuse Scenario | Implemented Defense Control | Verification Artifact |
| :--- | :--- | :--- | :--- | :--- |
| `SEC-01` | Confidentiality | `SITE_USER` assigned only to Site 1 requests `GET /api/v1/equipment?siteId=2` or `GET /api/v1/sites/2` (IDOR). | `SiteAccessAuthorizationService.assertCanAccessSite()` checks `op.user_site_access` server-side and throws `ForbiddenSiteAccessException` → `403 Forbidden`. | `SiteAccessAuthorizationTest.java` + Postman `403` test case. |
| `SEC-02` | Confidentiality | Database dump or Git repo inspection exposes user passwords or DB secrets. | BCrypt hashing (`BCryptPasswordEncoder(10)`), zero plaintext seeds in SQL, `.env` gitignored, CI check `QG-03` blocks committed `.env`. | `.github/workflows/foundation-checks.yml`, `SecurityConfig.java`. |
| `SEC-03` | Integrity | Malicious or faulty client injects negative kWh (`-0.5`) or SQL injection payloads via `POST /api/v1/readings`. | DTO Jakarta Bean Validation (`@DecimalMin("0.0")`), PostgreSQL `CHECK (energy_kwh >= 0)`, parameterized JPA queries, and ETL `dw.quarantine`. | `test_etl_transform.py` (`NEGATIVE_KWH`), `GlobalExceptionHandler.java`. |
| `SEC-04` | Integrity / Availability | Retrying meter gateway floods duplicate readings concurrently to inflate billing/kWh totals. | Service pre-check + PostgreSQL `UNIQUE (meter_id, reading_timestamp_utc)` returning deterministic `200 DUPLICATE_IGNORED` without extra rows or alerts. | `EnergyReadingService.java`, `V001` unique constraint, `test_idempotent_rerun`. |
| `SEC-05` | Integrity / Least Privilege | Operational backend bug attempts to drop/alter DW facts, or ETL bug alters operational alerts. | Dedicated PostgreSQL roles (`init-schemas-and-roles.sh`): `op_app_user` (`op.*` only), `etl_user` (read-only `op.*`, write `dw.*`), `bi_readonly_user` (read-only `dw.*`). | `infrastructure/postgres/init-schemas-and-roles.sh`. |

---

## 3. Transport & Deployment Boundary Note

- Local academic MVP runs HTTP Basic over `localhost` for frictionless Swagger UI & Postman inspection (`ADR-0006`).
- Any non-localhost deployment MUST terminate **TLS 1.2+ (HTTPS)** at a reverse proxy so Basic Authorization headers are encrypted in transit.
