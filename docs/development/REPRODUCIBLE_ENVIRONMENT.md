# Reproducible Local Development Environment Guide

> **Primary Workstation Baseline:** Apple Silicon MacBook Pro (`M1 Pro`, `arm64`, `16 GB` unified memory, `macOS`).  
> **Honesty Status:** This guide reflects the **verified baseline machine state** observed during foundation setup and defines the exact prerequisites needed once architectural ADRs (`ADR-0002`, `ADR-0003`, `ADR-0005`, `ADR-0008`) are approved.

---

## 1. Verified Current Machine Inventory (Observed Pre-Bootstrap)

| Tool | Currently Verified on Local Mac | Target Version Once ADRs Accepted | Purpose |
| :--- | :--- | :--- | :--- |
| **OS / CPU** | `macOS` (`arm64` Apple Silicon) | `macOS` (`arm64`) | Primary development environment |
| **Git** | `2.54.0` (Apple Git) — **Installed** | `>= 2.40` | Version control & collaboration |
| **Python** | `3.9.6` (macOS system Python) — **Installed** | `3.11.x` or `3.12.x` via `venv` (recommended when ETL starts) | Foundation checks today; ETL & PyTest later (`ADR-0005`) |
| **Java JDK** | **Not yet installed** | Temurin / Adoptium **Java 21 LTS (`arm64`)** | Operational Backend (`ADR-0002`) |
| **Maven** | **Not yet installed** | Committed Maven Wrapper (`./mvnw`) — no global install required | Deterministic Java build (`ADR-0002`) |
| **Container Runtime** | **Not yet installed/accessible** | **OrbStack** (preferred lightweight for M1 Pro 16 GB) or **Docker Desktop** with Rosetta enabled | Local DB container + backend packaging (`ADR-0008`) |
| **Database Client** | TBD | Azure Data Studio / DBeaver / `sqlcmd` (or `psql` if Postgres chosen in `ADR-0003`) | Inspecting `op.*` & `dw.*` schemas |
| **Power BI Desktop** | **Not native on macOS** | Windows teammate machine / Windows ARM VM / Power BI Service | DW BI dashboard authoring (`ADR-0007`) |

---

## 2. Apple Silicon (`arm64` / 16 GB RAM) Compatibility Notes

1. **SQL Server Container Constraint (`RISK-01`):** Official `mcr.microsoft.com/mssql/server:2022-latest` images are `linux/amd64`. On Apple Silicon, they require Rosetta x86_64 emulation (supported cleanly in **OrbStack** or **Docker Desktop** with *Use Rosetta for x86_64/amd64 emulation* enabled) and reserve ~1.5–2 GB RAM.
2. **Memory Budget Strategy (16 GB Unified Memory):**
   - Run **only** the database container inside Docker during daily coding (~2 GB RAM).
   - Run Spring Boot (native `arm64` JDK 21) and Python ETL (native `arm64` `.venv`) directly on macOS for maximum speed and low RAM footprint.
   - Never spin up redundant monitoring stacks (Prometheus/Grafana/ELK) or message brokers (Kafka).
3. **Database Fallback Path:** If SQL Server Rosetta emulation proves unstable or if `OQ-11` confirms SQL Server is not strictly mandatory, `ADR-0003` explicitly documents native `arm64` PostgreSQL (~200 MB RAM) as a drop-in schema-compatible alternative.

---

## 3. Environment Configuration & Secrets Protocol

1. Copy `.env.example` to `.env` locally (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
2. Replace every `CHANGE_ME_*` placeholder with strong local-only credentials.
3. Verify `.gitignore` excludes `.env` and run the foundation secret check (`COMMANDS_REFERENCE.md`).

---

## 4. Planned Setup, Seed, Test & Reset Workflow (Activated After ADR Approval)

Once `ADR-0002`–`ADR-0008` are `Accepted` and modules are implemented, a new developer will reach a known working state via:
1. **Start Database:** `docker compose -f infrastructure/docker-compose.yml up -d` *(Planned)*
2. **Run Migrations (`op.*` + `dw.*`):** Flyway migrate command (`ADR-0004`) *(Planned)*
3. **Seed Deterministic Synthetic Data:** `python data-platform/datasets/generate_dataset.py --seed 42` *(Planned)*
4. **Run Backend & Unit/Integration Tests:** `./mvnw verify` inside `backend/` *(Planned)*
5. **Run ETL & PyTest Suite:** `pytest` + `python -m etl.pipeline` inside `data-platform/etl/` *(Planned)*
6. **Clean Reset / Recovery:** `docker compose -f infrastructure/docker-compose.yml down -v` followed by steps 1–3 *(Planned)*

> Exact runnable commands for every milestone will be moved from *Planned* to *Verified* in [`COMMANDS_REFERENCE.md`](./COMMANDS_REFERENCE.md) only after actual execution on this machine.
