# Security Standards

> **Academic Basis:** ASE Module 10 (`Lecture 0 - CourseOverview.pdf`, p. 10 & p. 18 Deliverable #9 "Security analysis"); DW Security (`Lecture#0`, p. 5–6).

---

## 1. Secrets & Configuration Hygiene

- **Zero Secrets in Git:** Never commit passwords, API keys, JWT secrets, connection strings with credentials, or `.env` files (enforced by `.gitignore` and `.github/workflows/foundation-checks.yml`).
- Provide only safe `CHANGE_ME_*` placeholders in `.env.example`.
- All runtime secrets MUST be injected via environment variables or local non-committed `.env` files.
- Do not blindly set `trustServerCertificate=true` outside explicitly isolated local-development profiles; document the TLS setting clearly.

---

## 2. Authentication, Password Storage & Authorization

- **Password Storage:** Store passwords exclusively as strong adaptive hashes (**BCrypt**, cost factor ≥ 10). Never store plaintext passwords or reversible encryption in SQL seed scripts or logs.
- **Least-Privilege Database Roles:**
  - Operational Backend login (`DB_OP_USER`): read/write on `op.*` ONLY; zero access to `dw.*`.
  - ETL Pipeline login (`DB_ETL_USER`): read-only on `op.*` contract views/tables; read/write on `dw.*`.
  - BI / Reporting login: read-only on `dw.*` analytical views (`dw.vw_*`) ONLY.
- **Role-Based Access Control (RBAC) & Site-Level Data Isolation (`FR-07`):**
  - Default-deny on all `/api/v1/**` endpoints (except explicitly approved public health/Swagger endpoints in local profile).
  - `ADMIN`: authorized across all sites, equipment, meters, and alerts.
  - `SITE_USER`: authorized **exclusively** for sites mapped in `op.UserSiteAccess`. Every site-, equipment-, meter-, reading-, and alert-scoped read/write endpoint MUST verify site ownership server-side before returning or mutating data (preventing IDOR / broken object-level authorization).

---

## 3. Input Validation & Injection Defense

- Validate all API inputs via strict Jakarta Bean Validation DTOs (`@NotNull`, `@Positive`, `@DecimalMin("0.0")`, bounded string lengths, ISO-8601 UTC timestamps).
- Use JPA parameterized repositories and SQLAlchemy/DB-API bound parameters everywhere — **zero** string-concatenated SQL.
- Return sanitized RFC 7807 error envelopes without exposing internal stack traces, SQL table names, or framework internals.

---

## 4. Logging Privacy & Dependency Security

- Never log `Authorization` headers, passwords, BCrypt hashes, or raw DB connection strings.
- Pin dependency versions explicitly (`pom.xml`, `requirements.txt` / lockfile) and review dependencies for known CVEs before adding any new library.
- Document threats, assets, vulnerabilities, and controls in a dedicated Security Analysis artifact prior to final delivery (aligning with ASE Deliverable #9).
