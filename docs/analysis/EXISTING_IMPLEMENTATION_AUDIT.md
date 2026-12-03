# Existing Smart Energy Implementations — Critical Audit

## Scope and confidence

Inspected three ZIP archives by listing contents and reading selected archived files, plus the three currently extracted folders. No source was modified and no project tests/builds were run. Extracted folders appear related to the archives by name and content; exact archive-to-directory identity was not verified. Existing implementations are untrusted student references, not canonical or validated deliverables.

## Summary by submission

| Reference | Verified contents | Academic value | Critical gaps / disposition |
|---|---|---|---|
| `Smart Energy.zip` / `Smart Energy/` | Spring Boot Java rule/alert module; `ConsumptionRule`, threshold and sustained-consumption rules; alert state enum/lifecycle; mock notification adapter; SQL Server scripts for `op.Alerts`, notification log, DW quarantine, watermarks and reconciliation; UML documentation and `target/` artifacts. | Potential evidence for OO interfaces, rule behavior, alert state transitions, unit tests, SQL constraints and data-quality concepts. | **Improve / selectively rebuild.** No reading/site/equipment CRUD or visible REST controller in the reviewed module; the SQL alert tables are not wired into the in-memory service; process-local `ConcurrentHashMap` loses alerts on restart; transition check/update is not atomic; notifier is invoked before alert persistence; no durable retry/outbox shown. Sustained rule accepts history without enforcing same site/equipment/meter or cadence. Parameters lack validation. Test class appears in two package paths; verify duplication and reports before reuse. Documentation references `class-diagram.png`, `sequence-diagram.png`, `state-machine-diagram.png`, while extracted image names are generic `Code_Generated_Image...`; links do not match the listed files. `target/` classes/reports are generated artifacts, not source evidence. |
| `Smart-Energy-Data-Pipeline-SQLServer.zip` / `Smart-Energy-Data-Pipeline/` | Spring API for meter readings; SQL Server operational table; Python/Pandas ETL; staging plus `dim_meter`, `dim_date`, `dim_time`, `fact_energy`; sample CSV; mapping, Docker Compose, transform unit test and optional HTTP concurrency script. | Strongest existing end-to-end DW teaching scaffold: API → operational records → Python transformation → dimensional load. Shows validations, duplicate constraint, surrogate meter key, date/time dimensions, SQL analysis potential. | **Improve / rebuild ETL control plane.** Extract reads the full source table with no incremental watermark. Loader deletes/reloads the entire staging table and writes rows one by one; no durable run/batch audit or structured quarantine; invalid rows are exported to CSV. Duplicate rows are dropped by transform and not accounted for as rejects. The fact grain and measurement semantics are not documented. Schema lacks site/equipment/tariff attributes. Timestamps are naive `LocalDateTime`/`DATETIME2`; timezone policy is unspecified. API uses pre-check plus unique constraint (race-handled), but error contract/security are minimal. `DB_PASSWORD` is a weak committed demo default and TLS certificate trust is disabled in the connection URL. |
| `Smart_Energy_Management_Project.zip` / `smart-energy-management/` | Spring Boot modular packages for sites, equipment, user/access; SQL DDL for site/equipment/users/access and a six-dimension `FactEnergyConsumption` star schema; implementation-scope, data dictionary, star diagram and security-test plan. | Useful foundation for site/equipment domain, role/site-access model, surrogate dimension keys, fact/dimension relationships and design documentation. | **Improve; validate before reuse.** README explicitly says FR-01/FR-07 were inferred from a picture with incomplete definitions. No reading-ingestion endpoint or ETL/ELT pipeline appears in the tree. DW schema is not connected to operational records by a source mapping/load. `Meter` and `Tariff` operational source ownership is absent. No test source files were listed; security tests are plans only. Basic authentication/CSRF-disabled configuration needs deployment-context review. Fact grain is described in the data dictionary but business measures and tariff effective-date handling need validation. |

## Specific technical review

### Pipeline/API

- `EnergyReadingController` validates required values and non-negativity manually; units/ranges and timestamp timezone are not specified. It returns generic maps and responds `200` for duplicates, `201` for new records.
- `EnergyReadingService` performs an existence check followed by save; database uniqueness and exception handling address concurrent duplicate races. The concurrency test is a standalone script dependent on a running API/database; it was not executed.
- `transform_readings` parses timestamps and numeric values, rejects invalid rows, deduplicates on meter/timestamp keeping the first, derives date/time keys and time-of-day labels. It does not preserve duplicate rejection lineage/count or check measurement relationships (for example power consistency).
- `extract_readings` selects all records ordered by ID. The ETL module has no incremental checkpoint, source snapshot boundary or committed batch audit.
- `load_dimensions_and_facts` stages the current batch after deleting prior staging rows; performs per-record dimension lookups/inserts and fact inserts; uses a source ID unique key for load idempotence. It does not show robust rerun behavior for dimension changes, batch recovery or reconciliation.
- The star schema is limited to meter/date/time. This is a valid small example but does not satisfy the team proposal’s richer site/equipment/tariff design without extension; those dimensions are not automatically a professor requirement.
- CSV visibly contains half-hour readings, duplicate timestamp row and a negative-valued row. The file is synthetic/example data; no analytical result was independently computed or claimed here.

### Rules/alerts

- Rule interface and immutable result style are useful seams for unit tests and may be retained after requirement review.
- Sustained rule sorts candidate history but does not filter entity identity. If mixed meters are supplied, unrelated readings may count together. If current timestamp is null, the current event is not in the sequence while its value is still returned as the measurement. Cadence/gaps are not checked.
- Alert state enum enforces a simple OPEN → ACKNOWLEDGED → RESOLVED path. In-memory storage and non-atomic read/check/write are inadequate if persistence or concurrent users are required.
- SQL has useful constraints and notification audit fields, but no reviewed repository/controller maps service state to those tables. The reconciliation query reconstructs time at minute precision (seconds set to zero) and counts by window, a possible mismatch for second-precision source timestamps; validate with explicit test fixtures before reuse.

### Management/access

- The package split around site/equipment/user/access/security is understandable. The SQL has FK constraints and a user-site join table.
- README claims site-scoped access; the security test matrix is unexecuted documentation and explicitly depends on seeded user/access rows.
- The DW schema has six named dimensions (Date, Time, Site, Equipment, Meter, Tariff) and a fact but no ETL path. Cost calculation and time-effective tariff selection are not demonstrated.

## Reuse / improve / rebuild / reject classification

| Component | Classification | Reason |
|---|---|---|
| OO rule interface, evaluation-result concept, threshold/sustained rule examples | **B — Improve** | Good teaching example and test seam; tighten validation, entity scoping, interval semantics and behavior from agreed rules before reuse. |
| Alert state model and SQL alert/quarantine/reconciliation concepts | **B/C — Improve selectively; rebuild integration** | Useful concepts, but in-memory lifecycle and disconnected SQL cannot be considered a functioning integrated feature. Rebuild persistence/transaction semantics only after requirements. |
| Reading API validation and DB uniqueness constraint | **B — Improve** | Valid starting pattern for idempotence; formalize API errors, idempotency contract, auth, units/timezone and integration tests. |
| Python transform rules and source-target mapping | **B — Improve** | Reusable examples, but document grain/units/time and make rejected/duplicate handling auditable. |
| Python full-table extraction/row-by-row loading and disposable staging | **C — Rebuild** | Does not substantiate incremental/recoverable ETL; performance and batch lineage are weak. Rebuild only if incremental loading is in approved scope. |
| Pipeline three-dimension schema | **B/C — Improve or rebuild after grain approval** | Structurally understandable but may not support agreed analytical questions; it is not automatically wrong solely for having fewer dims. |
| Site/equipment/user access package and relational constraints | **B — Improve** | Potential useful domain starting point; verify authorization and tests; do not accept inferred FR definitions as approved. |
| Six-dimension schema concept | **B — Improve** | Candidate model, but require grain, tariff validity and operational source mappings first. |
| Broken/mismatched UML image links and checked-in `target/` outputs | **D — Reject as evidence / replace later** | Current references are not reliable evidence; generated output should not be treated as source or kept as design authority. |
| Duplicate or inconsistent project variants as a combined codebase | **D — Reject** | No canonical selection or compatible contract; blind merge risks conflicting models and requirements. Keep originals untouched as references. |

## Validation status

No application was built or launched; no tests, SQL scripts, security checks, performance checks, or data-quality results were executed in this discovery. Presence of source files, YAML/SQL scripts, or prior `target/` outputs is not proof of current functionality. Any future reuse decision requires an isolated review/build/test and approved requirement mapping.
