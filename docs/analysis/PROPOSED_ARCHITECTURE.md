# Architecture Exploration — No Selection Made

## Decision status

**No technology stack, database topology, ETL architecture or presentation platform is approved here.** This document records the smallest coherent architecture that could satisfy the readable curriculum and the alternatives that need evidence. It is not an implementation specification. The two unreadable DW assignments and missing project rubric remain material constraints.

## Academic drivers

- ASE expects a systematic software process, requirements/specification, architecture/design, implementation, testing/QA, version control and documentation evidence. The course overview lists several practices but does not require microservices or cloud deployment.
- DW expects data integration, ETL, data quality, dimensional modeling, OLAP and BI/reporting evidence. The overview’s practical example is a staged warehouse pipeline, not a particular vendor stack.
- The team plan proposes operational and analytical domains, a SQL Server-backed project, Python ETL, and Power BI. These are team choices, not yet professor-confirmed requirements.

## Candidate logical flow (technology-neutral)

```text
Actors / meters / approved sample source
                |
                v
Operational application boundary
(site/equipment/meter, reading intake, validation, rules/alerts)
                |
          operational store
                |
       controlled extraction boundary
                v
staging -> type/unit/time normalization -> quality disposition
                |                         |
                |                         +-> reject/quarantine + reason + lineage
                v
warehouse dimensions + energy fact (approved grain)
                |
       analytical SQL / OLAP
                v
report/dashboard -> named business question -> supported insight
```

This is a candidate data journey. Every component must be marked implemented only after it exists and has been verified.

## Architecture options to compare

### Option A — One modular application and one SQL Server instance with separate schemas/databases

**Potential fit:** simple local demonstration; direct SQL Server practice; easy to show operational-to-warehouse data flow. Could use `op`/`dw` schemas or separate databases, but that ownership boundary is not selected.

**Risks/trade-offs:** analytical queries and ETL can contend with operational storage/permissions; schema ownership and credentials need strict separation; schema coupling can make student modules conflict. SQL Server container compatibility/resource use on Apple Silicon must be tested in the actual approved environment. A single server does not justify a single shared transactional model.

### Option B — Operational database plus separate warehouse database, same SQL Server service

**Potential fit:** clear database/schema ownership and permissions while retaining one local service and T-SQL practice. ETL boundary is explicit.

**Risks/trade-offs:** more setup/configuration; migrations and seed ordering need reproducibility; still shares the same engine/resource pool.

### Option C — Separate operational and analytical database services/technologies

**Potential fit:** stronger workload and ownership separation; can illustrate heterogeneous integration.

**Risks/trade-offs:** more infrastructure and integration/testing effort than current academic scope appears to require; not justified without assignment or scale need. Do not select just to appear modern.

### ETL implementation alternatives

- **Python batch ETL:** matches the team plan and existing pipeline; good for explicit extract/transform/load demonstration. Requires Python environment, SQL Server driver and dependable batch/run-state handling.
- **T-SQL ETL:** keeps transforms near SQL Server and may simplify local deployment; less appropriate if transformations need Python libraries and could obscure separation between extraction and target modeling.
- **Hybrid:** Python orchestration/validation plus T-SQL set-based loading; only choose if actual need and team skill justify additional boundary.

### Integration alternatives

- Direct periodic read from the operational database is simplest for a controlled academic pipeline, but requires read-only access, stable view/contract, consistency window and watermark strategy.
- File/CSV exchange demonstrates heterogeneous source integration and is easier to seed, but may not demonstrate live operational-to-warehouse integration unless explicitly connected.
- Message broker/event streaming is not warranted by readable requirements; it adds infrastructure and failure modes. Defer unless freshness or event-driven requirements are confirmed.

## Modelling boundary

ASE DFD should show logical movement and system boundary, with balanced decompositions. The container/component architecture should show implementation responsibilities. DW model should separately state fact grain, dimensions, measures, keys, history rules and metric definitions. Do not use one diagram as a substitute for all three.

The current student variants conflict: pipeline star has Meter/Date/Time; management schema proposes Site/Equipment/Meter/Tariff plus Date/Time; neither includes a complete, verified mapping. No fact grain is approved. Possible grain (not decision): one accepted meter observation at a defined instant. The academic tasks may specify otherwise.

## Reporting and presentation alternatives

- Power BI is a candidate for DW-facing dashboards if available and compatible with the team environment; actual usage/license/runtime has not been verified.
- SQL queries/results can demonstrate OLAP concepts with minimal additional UI and may be sufficient if the course rubric permits.
- Swagger UI/Postman are proposed in the team plan for operational API demonstration, not confirmed academic mandates.
- A custom presentation frontend is not necessary at discovery stage. If later approved, keep it as a separate demonstration client, not a replacement for operational APIs or BI evidence.

## Test/deployment strategy candidates

A proportionate plan would separate domain unit tests, API/persistence integration tests, ETL transformation/load tests, SQL schema/migration checks, data-quality/reconciliation checks and end-to-end acceptance scenarios. Use synthetic fixtures with clearly labeled provenance. Local Docker is a candidate, but SQL Server container viability, memory use and licensing must be verified before committing to it.

## Decisions still open

1. Read the two DW assignment scans and obtain project marking rubric.
2. Confirm stakeholder requirements, user roles, energy units, timestamp/timezone rules, reporting questions and target freshness.
3. Define fact grain and whether tariff/cost is in the minimum scope.
4. Select operational/warehouse database boundary and ownership.
5. Choose ETL extraction method, incremental-load semantics and rejection/reconciliation policy.
6. Confirm target operating environment and Apple Silicon-compatible SQL Server path.
7. Confirm reporting tool/access and whether Power BI is required/available.
8. Select process model, Git collaboration approach and CI platform based on the team and course requirements.

Until those are answered, this report intentionally leaves the architecture as alternatives, not a final diagram or stack commitment.
