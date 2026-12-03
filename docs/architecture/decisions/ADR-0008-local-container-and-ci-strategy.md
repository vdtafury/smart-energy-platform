# ADR-0008: Local Container Environment (Apple Silicon) and Modular CI Strategy

- **Status:** `Accepted` (Ratified by Project Owner on `2026-12-02` — Native `arm64` PostgreSQL 16 Docker Compose + Backend Dockerfile + Modular CI)
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `ASE-14` (DevOps & CI/CD), `OQ-11`, `OQ-15`, `REPRODUCIBLE_ENVIRONMENT.md`

---

## 1. Context

- The local workstation is an **Apple Silicon MacBook Pro (`M1 Pro`, `16 GB` unified memory, `arm64` macOS)**.
- Direct shell inspection confirmed `Python 3.9.6` and `git 2.54.0` are present, while `java`, `mvn`, and `docker` are not yet installed/accessible.
- SQL Server 2022 Docker images (`mcr.microsoft.com/mssql/server:2022-latest`) are `linux/amd64` only and require Rosetta emulation on Apple Silicon (e.g., via OrbStack or Docker Desktop with Rosetta enabled), consuming ~1.5–2 GB RAM.
- ASE (`Lecture 0`, pp. 18–19) lists Docker and CI/CD workflow as practical deliverables.

## 2. Problem Statement

How should local containerization and CI/CD be structured so they run smoothly on Apple Silicon M1 Pro (16 GB) and remain 100% honest in GitHub Actions?

## 3. Considered Alternatives

### Option A — Lightweight Docker Compose (Database + Optional Backend Container) via OrbStack/Docker Desktop (Rosetta) + Phased GitHub Actions CI (Recommended Proposal)
- **Description:**
  - Local dev runs a single database container via `infrastructure/docker-compose.yml` (pinned image tag, explicit memory cap, `.env` secrets, healthcheck) while running Spring Boot and Python ETL natively on Apple Silicon `arm64` for fast edit-test cycles; a multi-stage `Dockerfile` for `backend/` is provided for packaging/demo parity.
  - GitHub Actions uses modular workflows: `foundation-checks.yml` (active now) + future `backend-ci.yml`, `etl-ci.yml`, and `integration-ci.yml` added ONLY when those modules exist.
- **Pros:** Fits comfortably inside 16 GB unified memory; native `arm64` JVM & Python speed; clean Docker packaging evidence for ASE; honest CI with zero fake passing jobs.
- **Cons / Risks:** Requires installing OrbStack or Docker Desktop (with Rosetta for SQL Server) + Temurin JDK 21 + Python 3.11+ locally.

### Option B — Full All-in-Docker Local Stack (DB + Backend + ETL + Admin UI + Monitoring)
- **Description:** Run every service inside Docker Compose simultaneously during daily coding.
- **Pros:** Strict container parity.
- **Cons / Risks:** Slow rebuild cycles, high RAM pressure on 16 GB laptop, unnecessary operational friction.

### Option C — No Containers (Cloud-Only Hosted DB)
- **Description:** Host SQL Server/Postgres on a remote cloud free tier.
- **Pros:** Zero local DB RAM usage.
- **Cons / Risks:** Breaks offline reproducibility and lecture-hall live demo reliability; misses ASE containerization objective.

## 4. Proposed Decision

Adopt **Option A — Minimal Docker Compose (DB container + backend Dockerfile) + Native `arm64` Local Dev + Phased Modular GitHub Actions CI**.

## 5. Rationale

Respects the 16 GB Apple Silicon hardware budget, keeps local iteration fast, fulfills ASE DevOps/Docker/CI deliverables, and guarantees CI workflows only verify real artifacts.

## 6. Consequences

- **Positive:** Fast, reproducible local setup and clean CI expansion per milestone.
- **Trade-offs:** SQL Server Rosetta emulation must be smoke-tested on the M1 Pro immediately after Docker/OrbStack installation (`ENGINEERING_RISKS.md` `RISK-01`).
- **Required Follow-Up:** Confirm DB engine (`ADR-0003`) and GitHub repository availability (`OQ-15`).
