# Coding Standards (Java, Spring Boot, Python, T-SQL)

> **Purpose:** Enforce uniform style, naming, error handling, and clarity across all languages in `smart-energy-platform/`.

---

## 1. General Rules (All Languages)

- Formatting baseline: UTF-8, LF line endings, final newline, no trailing whitespace (enforced via `.editorconfig`).
- Names must reflect domain concepts (`EnergyReading`, `ConsumptionRule`, `FactEnergyConsumption`), not generic placeholders (`Data`, `Manager`, `Helper`, `Util`).
- Keep functions cohesive and focused; avoid deep nesting via early guard clauses.
- Comments explain **why** (business rationale, academic link, edge-case trade-off), never restate obvious syntax.
- Never hardcode credentials, hosts, or environment-specific paths in source code.

---

## 2. Java & Spring Boot (`backend/`)

- **Indentation:** 4 spaces; standard Java conventions (`PascalCase` classes/records/enums, `camelCase` methods/variables, `UPPER_SNAKE_CASE` constants, lowercase packages under `com.smartenergy.<module>`).
- **Package-by-Feature (Modular Monolith):** Organize by business capability (`site`, `equipment`, `meter`, `ingestion`, `rules`, `alerts`, `security`, `shared`), each keeping `api` (controllers/DTOs), `domain` (entities/rules/enums), `service` (use cases), and `repository` clearly separated.
- **Constructor Injection Only:** Never use field `@Autowired`; declare dependencies `private final` for explicit testability.
- **DTO Isolation:** Never expose JPA `@Entity` classes directly as REST request/response payloads; use immutable Java `record` DTOs with Jakarta Bean Validation annotations (`@NotNull`, `@DecimalMin`, etc.).
- **Domain Precision & Time:** Use `BigDecimal` for all energy (`kWh`), power (`kW`/`W`), voltage, current, and monetary values — never `float`/`double`. Use `Instant` / `OffsetDateTime` in UTC — never naive `LocalDateTime` for event timestamps.
- **Exception Handling:** Centralize HTTP error mapping in a `@RestControllerAdvice` returning RFC 7807 / consistent structured error payloads (`API_STANDARDS.md`).
- **Logging:** Use SLF4J with parameterized placeholders (`log.info("event=reading_ingested meterId={}", id)`), never `System.out.println` and never log secrets/passwords.

---

## 3. Python (`data-platform/etl/`, `data-platform/datasets/`, `tests/`)

- **Style:** Follow PEP 8, 4-space indentation, max line length 100 chars (formatted/linted with `ruff` once Python modules are bootstrapped).
- **Type Hints:** Annotate function signatures with explicit Python type hints (`def transform_batch(df: pd.DataFrame) -> TransformResult:`).
- **Pure Transformations:** Keep transformation/validation logic pure and decoupled from DB I/O so unit tests run instantaneously without a live database.
- **Database Access:** Always use parameterized queries via SQLAlchemy / DB-API — never construct SQL via string interpolation/f-strings with data values.
- **Set-Based / Batch I/O:** Avoid row-by-row `INSERT` loops for warehouse loads; use batched/set-based staging and `MERGE` / bulk inserts.
- **Logging:** Use Python `logging` module with structured key-value or JSON formatting (no bare `print()` in production ETL code).

---

## 4. SQL Server / T-SQL (`data-platform/database/`, `data-platform/analytics/`)

- **Keywords & Formatting:** `UPPERCASE` SQL keywords (`SELECT`, `CREATE TABLE`, `INNER JOIN`, `GROUP BY ROLLUP`), 4-space indentation, explicit column lists (never `SELECT *` in production views, procedures, or ETL extracts).
- **Schema Qualification:** Always qualify every object with its explicit schema (`op.EnergyReadings`, `dw.FactEnergyConsumption`, `dw.DimDate`) — never rely on implicit `dbo.`.
- **Naming Convention (Unified PascalCase across SQL Server):**
  - Tables: `op.Sites`, `op.Equipment`, `op.Meters`, `op.EnergyReadings`, `op.Alerts`, `op.AlertNotifications`; `dw.StgEnergyReadings`, `dw.DimDate`, `dw.DimTime`, `dw.DimSite`, `dw.DimEquipment`, `dw.DimMeter`, `dw.DimTariff`, `dw.FactEnergyConsumption`, `dw.Quarantine`, `dw.EtlWatermarks`, `dw.ReconciliationRuns`.
  - Views: `dw.vw_<Purpose>` (e.g., `dw.vw_ConsumptionBySite`).
  - Stored Procedures: `dw.sp_<Action>` (e.g., `dw.sp_UpdateWatermark`, `dw.sp_RunReconciliation`).
  - Constraints: `PK_<Table>`, `FK_<Table>_<RefTable>`, `UQ_<Table>_<Columns>`, `CK_<Table>_<Rule>`, `IX_<Table>_<Columns>`.
- **Safety:** Include `SET NOCOUNT ON; SET XACT_ABORT ON;` in stored procedures; wrap multi-statement mutations in explicit transactions.
