# ADR-0003: PostgreSQL 16 with Operational/Analytical Schema Separation and 6-Dimension Star Schema

- **Status:** `Accepted` (Ratified by Project Owner on `2026-12-02`)
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `DW-02` (OLTP vs OLAP), `DW-03` (DW Architecture), `DW-07` (Star Schema), `OQ-05`, `OQ-06`, `OQ-11`

---

## 1. Context

- The primary development machine is an **Apple Silicon MacBook Pro (`M1 Pro`, `arm64`, `16 GB` RAM)**.
- Microsoft SQL Server 2022 Docker images require `amd64` Rosetta emulation (~2 GB RAM overhead), whereas **PostgreSQL 16** runs natively on `arm64` (~150–250 MB RAM), starts in < 2 seconds, supports full ANSI SQL OLAP (`GROUP BY ROLLUP`, `GROUPING SETS`, `CUBE`, window functions, `FILTER`), supports strict `op.*` and `dw.*` schemas + role-based isolation, integrates natively with Spring Boot, Flyway, Python (`psycopg`), and **Power BI Desktop's built-in PostgreSQL connector**.
- `Lecture#0-Data Warehouse-Introduction.pdf` does not mandate SQL Server; `Assignment (2)` allows relational SQL engines + Power BI.
- The project owner explicitly selected **PostgreSQL 16** for maximum speed, simplicity, and Apple Silicon efficiency, and approved **including Tariff & Cost (`dim_tariff`, `cost_amount`)** with a **15-minute meter-reading Fact Grain** to enrich business insights and oral defense.

## 2. Accepted Decision

1. **Database Engine:** **PostgreSQL 16** (`postgres:16-alpine`, native `arm64`), single database `smart_energy_platform`.
2. **Strict Schema & Role Separation:**
   - `op.*` schema — Owned exclusively by `backend/` (`op_app_user` has read/write on `op.*`, zero privileges on `dw.*`).
   - `dw.*` schema — Owned exclusively by `data-platform/etl/` (`etl_user` has read-only on `op.vw_etl_energy_readings_extract` and read/write on `dw.*`; `bi_readonly_user` has read-only on `dw.vw_*` and Star Schema tables).
3. **Approved Fact Grain (`OQ-05`):** **1 row in `dw.fact_energy_consumption` = 1 accepted smart-meter interval reading (15-minute cadence)** uniquely identified by `source_reading_id` and `(meter_key, date_key, time_key)`.
4. **Approved 6 Conformed Dimensions (`OQ-06`):** `dw.dim_date`, `dw.dim_time`, `dw.dim_site`, `dw.dim_equipment`, `dw.dim_meter`, and **`dw.dim_tariff`** (Time-of-Use Peak vs. Off-Peak rates in `EGP/kWh`), yielding additive measures `energy_consumed_kwh` and derived `cost_amount_egp`, plus semi-additive/non-additive telemetry `power_w`, `voltage_v`, `current_a`.

## 3. Consequences

- **Positive:** Zero emulation risk on Apple Silicon, instant CI/local startup, full OLAP SQL expressiveness, rich cost/tariff managerial insights for Prof. Farouk.
- **Trade-offs:** Standard PostgreSQL `snake_case` unquoted identifiers (`op.energy_readings`, `dw.fact_energy_consumption`, `dw.vw_consumption_by_site`) replace SQL Server `PascalCase` brackets — cleanly standardized across Flyway migrations, JPA mappings, Python ETL, and Power BI views.
