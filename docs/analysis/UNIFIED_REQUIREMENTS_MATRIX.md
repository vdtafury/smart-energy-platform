# Unified Academic-to-Project Traceability Matrix

## Status semantics

- **Academic confirmed**: source explicitly includes the concept or expectation.
- **Project evidence absent/partial**: reviewed references contain some artifacts, but integration/verification is incomplete.
- **Proposed**: recommended project evidence, not an approved feature or professor requirement.
- **UNVERIFIED**: primary assignment/lecture source is unreadable or incomplete.

The matrix traces course concept → project evidence. It does not convert every course topic into a feature requirement.

| Course / ID | Academic requirement or concept | Integrated-project feature / application | Evidence / deliverable | Current status |
|---|---|---|---|---|
| ASE-01 | SDLC/process models; Agile vs traditional | Select and document an iterative process for the team | Process rationale, backlog/change history, milestone acceptance records | Academic scope confirmed; project process not approved |
| ASE-02 | Requirements engineering and determination | Discover stakeholders, goals, constraints, behaviors and transitions | SRS, stakeholder register, change log and traceability | Course scope confirmed; primary lecture partly inaccessible; project requirements not baselined |
| ASE-03 | Functional/NFR distinction and measurable NFRs | Specify reading intake, role access, alert behavior and quality constraints | IDs, acceptance criteria, verification method, requirement source | Assignment 3 confirms concepts; actual values need stakeholder agreement |
| ASE-04 | DFD process modeling, levels, balancing | Model meter → ingestion → validation → operational store → ETL → DW → reports | Context/Level-0/selected Level-1 DFD plus data-flow dictionary | Lecture/assignments confirmed; Smart Energy diagrams not yet created |
| ASE-05 | OO concepts and OOA/OOD | Model Site, Equipment, Meter, Reading, Rule, Alert and integration abstractions only as justified | Class/domain diagram, implementation evidence, explanation of encapsulation/polymorphism | OO lecture and course objective confirmed; no canonical model |
| ASE-06 | Architecture views/styles, design quality and patterns | Separate operational responsibilities from analytical processing with controlled contracts | Context/container/component diagrams; design rationale and ADRs | Course-listed; architecture option remains unresolved |
| ASE-07 | Testing, V&V and test design | Validate input boundaries, authorization, rule transitions, ETL quality and end-to-end lineage | Test plan/cases, actual run output, review/UAT evidence, defects | System-testing lecture confirmed; previous project test status unverified/not rerun |
| ASE-08 | QA, metrics, code review, static analysis | Apply proportionate review and automated checks to modules that exist | Review checklist, static check report, defect/quality notes | Course-listed; not demonstrated in canonical project |
| ASE-09 | Version control, teamwork, CI/CD, DevOps | Controlled changes and repeatable build/test pipeline | Git history/review records, CI configuration and real run results | Course-listed/practical expectation; no canonical repository |
| ASE-10 | Security analysis and secure development | Site-level authorization and protected reading/alert data | Threat/abuse analysis, security tests, config/secrets review | Course-listed; solution controls not approved; prior tests only documented |
| ASE-11 | Maintenance, refactoring, technical debt, docs | Preserve decision and debt history; keep docs aligned with implementation | ADRs, known-debt log, versioned design/API docs, run guide | Course-listed; no canonical evidence |
| DW-01 | OLTP vs OLAP and warehouse purpose | Operational API supports current transactions; DW supports historical energy analysis | Architecture diagram, workload description, freshness decision | Course objective confirmed; implementation split currently inconsistent |
| DW-02 | Data source integration | Operational readings and approved supporting masters feed one analytical path | Source inventory, ownership, source-to-target map, lineage | Course topic confirmed; current pipeline only reads energy table; project source set unresolved |
| DW-03 | ETL, cleaning and transformation | Extract readings, standardize units/time, validate, route exceptions, load facts/dimensions | Executable ETL, mapping, batch/run log, quality report, rerun tests | ETL confirmed; existing implementation partial and not validated; assignments unreadable |
| DW-04 | Dimensional modeling, facts/dimensions/grain | Represent energy observations at an agreed analytic grain with conformed dimensions | Grain statement, ER/star diagram, data dictionary, DDL and sample query | Core concept confirmed; grain and dimensions not approved |
| DW-05 | Star and snowflake schemas | Select suitable design and explain alternatives | Schema diagram and rationale; optional comparison sketch | Both taught; choice unresolved |
| DW-06 | OLAP operations | Analyze consumption by agreed time/site/equipment/tariff cuts | SQL queries/BI interactions showing roll-up, drill-down, slice, dice, pivot | Course objective confirmed; no validated queries/report |
| DW-07 | Metadata, data quality, security | Trace metric definitions and source transformations; protect analytical access | Dictionary, lineage, quality rules/quarantine, access design | Course-listed; previous SQL concepts exist but are not integrated/verified |
| DW-08 | BI/reporting and decision support | Show evidence-backed energy insights | Query-backed dashboard/report and written interpretation | Course objective and suggested practical scope confirmed; no working dashboard verified |
| INT-01 | One project coherently serves both courses | Operational events produce governed analytical facts without conflating OLTP and DW | End-to-end diagram, one traced reading, API response, ETL run, warehouse row/query | Team intent confirmed; integration not demonstrated |
| INT-02 | Contract-first operational/analytical handoff | Align identifiers, units, timestamp policy, corrections, duplicates and schema changes | API contract, source-to-target contract, mapping/version policy | Engineering recommendation; no authoritative contract exists |
| INT-03 | Academic traceability and presentation | Make taught concept, implementation choice and proof visible to professor | Evidence index and presentation sequence keyed to IDs above | Recommendation aligned to course objectives; not implemented |
| DW-ASG-01 | DW Assignment 1 specific tasks | Unknown until scan is readable | Exact assignment mapping and artifacts | **UNVERIFIED** |
| DW-ASG-02 | DW Assignment 2 specific tasks | Unknown until all seven scanned pages are readable | Dataset/schema/query/report mapping | **UNVERIFIED** |

## Source cross-reference

For exact primary source sections, see `ASE_REQUIREMENTS.md` (“Primary-source references by ASE ID”) and `DATA_WAREHOUSE_REQUIREMENTS.md` (“Primary-source references by DW ID”). The readable source inventory and scan/extraction limits are in `SOURCE_COVERAGE_AND_VERIFICATION.md`. These source indexes intentionally use section/module names where PDF page numbers were not surfaced by extraction.

## Cross-course demonstration opportunities

1. One reading journey can support ASE DFD/data-flow modeling and DW source-to-target/ETL evidence—but each model has a distinct purpose and notation.
2. The rule/alert lifecycle can support OO/state modeling and state-transition testing; alert history can later become an analytical subject only if reporting questions require it.
3. Requirement IDs can trace from stakeholder need through operational API/warehouse design to tests and dashboard evidence.
4. Data-quality rules are both software behavior (validated/tested) and DW governance (accepted, rejected, reconciled, traceable).

## Required caveat

Do not mark any row “implemented” from a student archive alone. Implementation status must be established against the future canonical source tree and verified test/runtime evidence. The two unreadable DW assignments may materially change this matrix.
