# ADR-0002: Java 21 LTS and Spring Boot 3.4.x Baseline

- **Status:** `Accepted` (Ratified by Project Owner on `2026-12-02`)
- **Implementation Note (2026-12-03):** Current repository/CI execution uses Java 21 with system `mvn`; the recommended `mvnw` wrapper is not committed. This tooling drift is explicitly tracked as `TD-014`; it does not change the accepted Java/Spring versions or justify claiming a wrapper exists.
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `ASE-05` (OO Design), `ASE-17` (Maintainability), legacy conflict audit

---

## 1. Context

The three legacy student implementations used three incompatible Java/Spring Boot combinations:
- `smart-energy-management/`: Java 21 + Spring Boot `3.4.5`
- `Smart-Energy-Data-Pipeline/`: Java 17 + Spring Boot `3.3.5`
- `Smart Energy/`: Java 21 + Spring Boot `4.2.0` (experimental/divergent starter names such as `spring-boot-starter-webmvc`)

Furthermore, the local Apple Silicon macOS machine currently has **no JDK or Maven installed** in the active shell (`VISUAL_VERIFICATION_ADDENDUM.md`), so we have a clean slate to standardize once.

## 2. Problem Statement

Which Java JDK version, Spring Boot line, and build tool should standardize `backend/`?

## 3. Considered Alternatives

### Option A — Java 21 (LTS) + Spring Boot 3.4.x (LTS-aligned stable 3.x) + Maven Wrapper (`mvnw`) (Recommended Proposal)
- **Description:** Standardize on Java 21 LTS (native `arm64` Temurin/Adoptium on Apple Silicon), stable Spring Boot `3.4.x`, and Maven with committed `./mvnw` wrapper.
- **Pros:** Native Apple Silicon `arm64` JDK; mature Spring Security / Spring Data JPA / Springdoc OpenAPI ecosystem; supports Java `record` DTOs cleanly; Maven Wrapper removes global Maven version drift across machines.
- **Cons / Risks:** Requires installing JDK 21 locally before backend development begins.

### Option B — Spring Boot 4.x (as seen in legacy Track 3)
- **Description:** Adopt Spring Boot `4.2.0`.
- **Pros:** Newer major line.
- **Cons / Risks:** Ecosystem friction with third-party starters (Springdoc OpenAPI, Flyway, MSSQL drivers); unnecessary risk for an academic deliverable.

### Option C — Python FastAPI Operational Backend
- **Description:** Unify backend and ETL in Python.
- **Pros:** Single language across repo.
- **Cons / Risks:** Less natural fit for classical Java OO/interface/enterprise design patterns emphasized in `Lecture 1 -ObjectOrientedConcepts.pdf` and diverges from all team reference slices.

## 4. Proposed Decision

Adopt **Option A — Java 21 LTS + Spring Boot 3.4.x + Maven Wrapper (`./mvnw`)**.

## 5. Rationale

Eliminates version fragmentation across legacy tracks, offers rock-solid ecosystem compatibility (SQL Server JDBC, Flyway, Spring Security, JUnit 5, Springdoc OpenAPI), and guarantees deterministic builds via `./mvnw`.

## 6. Consequences

- **Positive:** One coherent runtime, strong static typing, clean OO demonstration.
- **Trade-offs:** Requires installing Temurin JDK 21 (`arm64`) on macOS (`docs/development/REPRODUCIBLE_ENVIRONMENT.md`).
- **Required Follow-Up:** Owner approval before generating `backend/pom.xml`.
