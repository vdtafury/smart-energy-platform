# ADR-0006: Authentication, RBAC, and Site-Level Data Isolation

- **Status:** `Accepted` (Ratified by Project Owner on `2026-12-02` — Option A: Stateless HTTP Basic + BCrypt + Site-Level Data Isolation)
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `ASE-15` (Security), `FR-007` (Access Isolation), `OQ-13`

---

## 1. Context

- ASE Module 10 (`Lecture 0`, p. 10 & p. 18 Deliverable #9) requires authentication, authorization, secure coding, and security analysis.
- The Smart Energy operational domain requires role separation (`ADMIN` vs. `SITE_USER`) so a site operator can view and manage only their authorized sites, equipment, meters, readings, and alerts.
- Legacy `smart-energy-management/` used Spring Security HTTP Basic + BCrypt with `AppUser` and `UserSiteAccess` tables, but had zero executed automated security tests.

## 2. Problem Statement

Which authentication mechanism and authorization enforcement architecture should protect `backend/` REST APIs without over-complicating local/Swagger testing?

## 3. Considered Alternatives

### Option A — Spring Security Stateless HTTP Basic (over HTTPS in prod) + BCrypt + Server-Side Site-Access Guard (Recommended MVP Proposal)
- **Description:** Stateless `Spring Security` with `BCryptPasswordEncoder` backed by `op.AppUsers` and `op.UserSiteAccess`. Dedicated `SiteAccessAuthorizationService` validates site ownership on every `SITE_USER` request before data access.
- **Pros:** Zero external identity server overhead; effortless live demonstration in Swagger UI and Postman (`Authorize` dialog); easy automated MockMvc/integration testing (`401`, `403`, `200`).
- **Cons / Risks:** HTTP Basic sends credentials on every request (acceptable for local academic MVP demo; must explicitly document HTTPS requirement in Security Analysis).

### Option B — Stateless JWT Bearer Tokens (Self-Issued Login Endpoint)
- **Description:** `POST /api/v1/auth/login` issues signed short-lived JWT containing `role` and user identity; server still checks `op.UserSiteAccess` for fresh authorization.
- **Pros:** Closer to modern SPA/mobile REST security; avoids sending passwords per request.
- **Cons / Risks:** Adds token-signing secret management, expiration/refresh edge cases, and extra Postman/Swagger steps without adding new academic coverage over Option A unless requested in `OQ-13`.

### Option C — External OAuth2 / OIDC Identity Provider (Keycloak / Auth0)
- **Description:** Delegate auth to an external container/cloud IdP.
- **Pros:** Enterprise SSO.
- **Cons / Risks:** Unjustified infrastructure complexity and RAM cost on 16 GB laptop; out of syllabus scope.

## 4. Proposed Decision

Propose **Option A (Spring Security Stateless HTTP Basic + BCrypt + centralized server-side `SiteAccessAuthorizationService`)** as the lean MVP baseline, with clean extensibility to **Option B (JWT)** if explicitly preferred in `OQ-13`.

## 5. Rationale

Maximizes security testability and live professor demonstrability (`ADMIN` vs. `SITE_USER` `403` isolation) while keeping secrets management simple and auditable.

## 6. Consequences

- **Positive:** Automated integration tests can prove zero IDOR across every site-scoped endpoint.
- **Trade-offs:** Security analysis document must explicitly note TLS transport requirement for non-local deployments.
- **Required Follow-Up:** Confirm preferred auth mechanism and role list in `OQ-13`.
