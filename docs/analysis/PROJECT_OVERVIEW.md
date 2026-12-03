# Smart Energy Management System — Discovery Overview

## Status

This is a source-grounded discovery snapshot, not an approved requirements baseline or architecture. The canonical implementation remains unselected. No business features are being implemented. The three Smart Energy submissions and their extracted directories are reference material only.

## What the proposed project is

The team planning document describes one Smart Energy Management System with two related concerns:

- An operational system for sites/equipment/meters, reading intake, validation, rules and alerts.
- An analytical platform that extracts operational readings, cleans/transforms them, loads a dimensional warehouse and supports analysis/reporting.

This is a coherent project direction, not a confirmed professor-issued system specification. The plan is an internal team proposal and includes features, candidate technologies, and a schedule. Its schedule is intentionally excluded from this analysis.

These are candidate capabilities, not approved requirements. The plan's RTL text extraction is imperfect, so exact FR definitions should be checked against a legible source before baseline approval. The same plan proposes a shared SQL Server with operational (`op`) and warehouse (`dw`) schemas, consistent identifiers/units, Python ETL, SQL/OLAP and Power BI. These are proposals, not selected architectural decisions.

| Team-plan label | Candidate capability (paraphrased from the readable plan) | Evidence needed before acceptance |
|---|---|---|
| FR-01 | Site/equipment/meter management | Stakeholder scope, entity definitions, CRUD/access rules |
| FR-02 | Timestamped energy-reading ingestion and field/unit validation | API contract, accepted units, timestamp policy, negative/boundary cases |
| FR-03 | Duplicate prevention/idempotent retry | Canonical identity key, retry response semantics, concurrency tests |
| FR-04 | Consumption rule engine/threshold evaluation | Approved rule definitions, entity scope, evaluation cases |
| FR-05 | Alert creation, acknowledgement and resolution lifecycle | State model, role permissions, transition tests |
| FR-06 | Read/query interfaces for readings and alerts | User stories, filters, pagination and API evidence |
| FR-07 | Roles and site-level access isolation | Role model, user/site associations, authorization tests |
| FR-08 | Structured logging | Log fields, correlation needs, privacy/security constraints |
| FR-09 | Mock notification adapter | Explicitly demo-only boundary and notification failure tests |

The plan's fixed schedule is intentionally not carried forward. See `OPEN_QUESTIONS.md` for unresolved scope/definition decisions.

## Academic basis

The ASE course overview explicitly covers lifecycle/process models, requirements engineering, architecture/design, OO design and patterns, Agile, testing, QA, DevOps/CI/CD, security, distributed/cloud topics, maintenance, project management, metrics and documentation. It says a practical course project should demonstrate engineering practices and lists example deliverables such as an SRS, use-case and architecture diagrams, appropriate class/component diagrams, database design, source, test plan/cases, CI/CD, security analysis, documentation and a final presentation. The exact grading rubric is not present in the reviewed materials.

The DW course overview covers warehouse fundamentals, OLTP/OLAP, architecture, source integration, ETL, cleaning/transformation, dimensional modeling, facts/dimensions, star/snowflake, data marts, OLAP operations, implementation, metadata/data quality, BI and decision support. It proposes a sales warehouse as a practical project example; it does not explicitly assign Smart Energy or require SQL Server in the reviewed course overview.

The readable DFD assignments are examples about online shopping and university registration. They request context and Level-0 DFDs. Assignment 3 is a requirements-determination exercise. Two DW assignment PDFs are scanned and remain unverified, so DW assignment-specific deliverables cannot yet be asserted.

## Evidence labels used in these reports

- **Confirmed academic scope**: explicitly stated in a course overview, lecture or readable assignment.
- **Course-listed / expected**: included as an objective, topic or practical-project expectation, but not necessarily a graded requirement for this particular system.
- **Team proposal**: present in the Smart Energy planning document or prior student implementation; not professor-mandated.
- **Engineering recommendation**: proposed evidence or quality practice, not an academic requirement.
- **Unverified**: relevant primary source is unreadable or not supplied.

## Workspace and project inventory

The workspace contains course PDFs, three ZIP archives and three extracted Smart Energy directories. There is no `analysis/` directory before this report and no indication that the workspace root is a canonical Git repository. The extracted folders appear to be related to the archives by name/content, but byte-for-byte identity has not been established.

1. `Smart Energy.zip` / `Smart Energy/`: a Spring Boot rules-and-alerts slice, SQL scripts for alerts and DW quality/reconciliation, documentation and build artifacts.
2. `Smart-Energy-Data-Pipeline-SQLServer.zip` / `Smart-Energy-Data-Pipeline/`: a Spring ingestion API, Python ETL, SQL Server operational/warehouse schemas, a synthetic CSV and limited tests.
3. `Smart_Energy_Management_Project.zip` / `smart-energy-management/`: a Spring CRUD/access-control slice, SQL Server operational and star-schema scripts, and design/security documentation.

These are not yet one integrated, verified system. Their schemas and application responsibilities differ.

## Important limits

- `Assignment (1) DataWare House.pdf` (1 page) and `Assignment (2) DataWare house.pdf` (7 pages) need OCR; their instructions are **UNVERIFIED**.
- `Lecture 4 , 5 - Requirements Determination.pdf` cannot be extracted as a whole because page 35 of 40 needs OCR. The primary lecture is therefore not certified fully reviewed.
- `Mid & Quiz .pdf` has extractable text only before pages 4–14, which need OCR. It is supplementary assessment material, not a substitute for lectures.
- `Lecture#1-DWIntroduction.pdf` yielded text on information integration and the warehousing approach; this report does not claim visual review of its slides.
- The study guides `ASE.pdf` and `DW.pdf`, question banks, and solved midterm material are treated as secondary study aids, not as controlling project requirements.

See `SOURCE_COVERAGE_AND_VERIFICATION.md` for source-by-source status.

## Discovery conclusion

A single system can naturally satisfy both courses if requirements and evidence are organized around a common energy-reading lifecycle: operational capture and control create governed source data; an explicit extraction/quality/transformation process produces historical dimensional data; analytical queries and reports answer agreed business questions. The first shared artifact should be a validated requirements and evidence baseline, not code or a technology choice.

## References

- `Lecture 0 - CourseOverview.pdf`, ASE course scope, objectives and practical component (especially course scope and practical-component sections).
- `Lecture#0-Data Warehouse-Introduction.pdf`, course objectives, topics and suggested practical component.
- `Assignments-1-and-2-System-Modeling-II.pdf`, readable DFD exercise briefs.
- `Assignment3-System-Requirement-Determination.pdf`, readable requirements exercises.
- `خطة وتوزيع مهام مشروع إدارة الطاقة الذكية (7 أيام).pdf`, team-authored Smart Energy integration proposal; not an official academic specification.
