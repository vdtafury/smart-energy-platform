# Reproducible Local Development Environment Guide

> **Primary Workstation Baseline:** Apple Silicon MacBook Pro (`M1 Pro`, `arm64`, 16 GB unified memory, macOS).
>
> **Current Status:** ADR-0001–0006 and ADR-0008 are accepted, PostgreSQL 16 is the implemented database, and backend/frontend/ETL/container checks run in CI. The original Mac inventory below is historical; its current Java/Docker installation is **not freshly verified**.
>
> **Canonical Commands:** [`COMMANDS_REFERENCE.md`](./COMMANDS_REFERENCE.md). This guide owns prerequisites and environment boundaries rather than duplicating every command.

---

## 1. Required Toolchain

| Tool | Required baseline | Original Mac observation | Current execution evidence / purpose |
| :--- | :--- | :--- | :--- |
| **OS / CPU** | macOS or Linux; `arm64` and `amd64` supported by PostgreSQL 16 images | macOS `arm64` Apple Silicon | Linux GitHub Actions executes all four platform jobs |
| **Git** | `>= 2.40` | `2.54.0` installed | Branch/commit/PR evidence |
| **Python** | `3.11.x` or `3.12.x`; virtual environment recommended | System `3.9.6` was insufficient for the current baseline | Python 3.11 CI runs producer, ETL and PostgreSQL tests |
| **Java JDK** | Temurin / Adoptium **Java 21 LTS** | Not installed during foundation audit | Java 21 CI compiles/tests/packages Spring Boot |
| **Maven** | Maven 3.9+; use `mvn` | Not installed during foundation audit | CI uses `mvn`; **no Maven Wrapper is committed** |
| **Node.js** | **Node 22** with npm | Not part of the original foundation inventory | Current local suite has 44 tests; CI runs the same exact-install and `npm run check` gate |
| **Container Runtime** | OrbStack or Docker Desktop on Apple Silicon; Docker on Linux | Not installed/accessible during foundation audit | CI builds the production image and runs HTTP/SSE smoke |
| **Database** | **PostgreSQL 16** | Selection was pending during foundation audit | V001–V008 and real PostgreSQL/double-ETL smoke are implemented |
| **SQL Client** | `psql`, DBeaver, or another PostgreSQL-compatible client | TBD during foundation audit | Optional inspection tool; Python `psycopg` is the automated driver |
| **Power BI Desktop** | Windows teammate/machine or suitable Windows VM; PBIP/PBIR/TMDL-capable release | Not native on macOS | Editable PBIP source is authored and statically checked; no `.pbix`, Desktop refresh/render or Service evidence is claimed |

The current Linux agent sandbox has Node 22 and Python 3.11, but no local `java`, `mvn`, or `docker` CLI. This does not imply the same state on the owner's Mac; use the inventory commands below on the actual workstation.

---

## 2. Verify the Actual Workstation

```bash
uname -a
python3 --version
java -version
mvn -version
node --version
npm --version
docker version
docker compose version
```

If any command is unavailable, install that prerequisite rather than relabeling the step as verified. On Apple Silicon, select native `arm64` Java/Python builds and enable Docker virtualization. The current PostgreSQL 16 path does **not** require the obsolete SQL Server/Rosetta workaround described by early foundation documents.

### Resource guidance for 16 GB Apple Silicon

- Run PostgreSQL in Docker and Spring Boot/Python/Node natively during daily development when convenient.
- Avoid unapproved Kafka, Kubernetes, ELK, Prometheus/Grafana or additional service stacks.
- Keep Power BI authoring on Windows; a web chart is not evidence of a Power BI artifact.

---

## 3. Environment Configuration & Secrets Protocol

1. Copy `.env.example` to an ignored local `.env` only when using Compose:
   ```bash
   cp .env.example .env
   ```
2. Replace every `CHANGE_ME_*` placeholder with strong local-only credentials.
3. For the Next.js live BFF, configure ignored `presentation/.env.local` with `SPRING_API_URL` and a generated `SESSION_SECRET` of at least 32 random characters.
4. Never commit `.env`, `.env.local`, real database passwords, demo passwords, tokens or Power BI credentials.
5. Production/public setup requires HTTPS, managed secrets, strong non-demo users and a separately provisioned read-only BI role. Local/CI configuration is not public-deployment evidence.

---

## 4. Setup, Test & Reset Workflow

The exact commands and CI environment switches are maintained in [`COMMANDS_REFERENCE.md`](./COMMANDS_REFERENCE.md):

1. **Install prerequisites** and verify the versions above.
2. **Start PostgreSQL 16** with `infrastructure/docker-compose.yml`.
3. **Run backend tests / start Spring Boot** with explicit datasource and demo-user environment values; Flyway applies V001–V008.
4. **Generate deterministic synthetic data** with seed 42 and execute Python producer/ETL tests.
5. **Run PostgreSQL double ETL and reconciliation** using `tests/smoke/apply_postgres_migrations.py` for the isolated smoke database.
6. **Run the measured historical replay** with explicit admin credentials, then export operational readings and execute the real double-ETL gate.
7. **Install and verify the frontend** with `npm ci`, `npm run check`, and `npm audit --audit-level=high`.
8. **Optionally start the three local experiences:** Spring on 8080, Next.js on 3000 and producers in a separate shell. The browser uses only same-origin BFF URLs.
9. **Reset a disposable local environment** with `docker compose -f infrastructure/docker-compose.yml down -v`. This destroys the local volume; never run it against a hosted or valuable database.

## 5. Evidence Boundaries

- A clean local setup or successful CI run does not prove that the original Mac has currently installed tooling.
- Historical measured archives do not prove connected physical meters or current utility feeds.
- Local/container SSE does not prove public hosted SSE.
- The Power BI guide and authored PBIP prepare connection/model/measure acceptance only; static and PostgreSQL checks do not replace Windows/Desktop refresh/render execution and Service evidence, which remain external tasks.
