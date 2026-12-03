# Data Warehouse Academic Requirements and Evidence Map

## Interpretation rule

The course overview is the strongest readable source for course scope and expected learning. Its suggested sales project is an example, not proof that Smart Energy or any particular technology is mandatory. `DW.pdf` is a study guide and solved assignment companion, not a primary lecture or official assignment brief. Two DW assignment PDFs remain unreadable; their exact grading requirements are unknown.

| ID / concept | What the course material teaches | Academic status | Smart Energy demonstration and visible evidence |
|---|---|---|---|
| DW-01 Warehouse purpose and characteristics | A DW integrates and retains data for analysis/decision support, unlike operational systems that serve routine transactions. The overview defines the repository as centralized, integrated and analytical. | Explicit course objective and overview topic. Inmon's four characteristics appear in secondary `DW.pdf`, not in the readable primary overview text. | State analytical questions, users and refresh/freshness expectations; explain why heavy historical queries should not be mixed indiscriminately with operational transactions. |
| DW-02 OLTP vs OLAP | OLTP handles day-to-day transactional operations; OLAP supports complex historical and multidimensional analysis. | Explicit in course objectives and topics. | Contrast API read/write transactions with warehouse/reporting queries; show where data is copied and what freshness is traded for analytical performance. |
| DW-03 DW architecture and layers | The course covers warehouse components/architecture, sources, integration and presentation/BI. The secondary guide discusses two-/three-layer and other architectures. | Architecture is explicit course scope. Specific architecture patterns in the secondary guide are supplementary, not confirmed assignment requirements. | Architecture diagram showing sources, staging/integration, warehouse and consumer/reporting layers; label implemented vs proposed. |
| DW-04 Source identification and integration | Identify source systems and combine heterogeneous data with consistent formats and meanings. Lecture #1 describes heterogeneous interfaces/representations, query-driven integration and the warehouse approach. | Explicit objective/topic; lecture #1 directly covers integration and warehousing approach. | Source inventory, ownership, schema profile, mapping document, conformance rules and lineage from operational reading fields to warehouse facts/dimensions. |
| DW-05 ETL / ELT | Extract, transform and load data; clean/standardize before analytical use. The overview explicitly calls out ETL. `DW.pdf` expands ELT, but this is secondary evidence. | ETL is explicit. ELT and cloud comparison are not confirmed as a required deliverable in the primary readable docs. | Reproducible batch ETL with staging, validation, transformations, load, run history and rejected-row handling. Demonstrate idempotent reruns and source/target reconciliation. |
| DW-06 Data cleaning and quality | Cleaning/transformation and data quality are listed; validation of inaccurate or inconsistent data appears in the readable midterm solutions. | Explicit topics/objective; more detailed assignment rules unavailable. | Named quality rules, accepted/rejected counts and reasons, a quarantine/review path, reconciliation report and tests. Do not silently discard bad data. |
| DW-07 Dimensional modeling, fact, dimension and grain | Design analytical fact/dimension tables; measures belong in facts, descriptive attributes in dimensions. The suggested DW project explicitly asks students to determine fact grain; `DW.pdf` further emphasizes that grain constrains analytical detail. | Fact/dimension design is explicit in the course objectives; grain is stated in the suggested practical project. Detailed grain methodology in `DW.pdf` is secondary. Assignment-specific requirements remain unverified. | Grain statement, bus/process analysis if applicable, star-schema diagram, DDL with keys/constraints, data dictionary and example queries. Explicitly test measure additivity and dimensions. |
| DW-08 Star vs snowflake | Star and snowflake are named course concepts; students should understand and construct each, and explain trade-offs. | Explicit course objective/topic. Which is required for this Smart Energy implementation is undecided. | Choose and justify a schema only after grain, reporting needs and source model are agreed; show one design and comparison, not two redundant implementations. |
| DW-09 OLAP operations | Roll-up, drill-down, slice, dice and pivot support multidimensional analysis. | Explicit course objective. | SQL queries or BI interactions that visibly perform each relevant operation over dated readings/sites/equipment; document the grouping dimensions. |
| DW-10 Data marts and implementation | Data marts, implementation, storage, indexing and performance appear in the course overview's scope. | Course-listed; specific advanced tuning requirements are not established. | If useful, define one focused subject/data mart. Show indexes only where query patterns justify them and provide measured results if claiming performance improvement. |
| DW-11 Metadata, governance and security | Metadata, quality and warehouse security are explicit topics. | Explicit course overview scope. | Data dictionary, source-to-target mapping, metric definitions, lineage and access boundaries. A small project can document metadata without standing up a separate metadata platform. |
| DW-12 BI, reporting and decision support | BI/dashboards/reporting support managerial decision-making; the suggested practical example includes SQL analysis, a dashboard and business insights. | Explicit objective; suggested practical component, not a confirmed Smart Energy grading rubric. | A handful of agreed energy questions, traceable SQL/BI views, a dashboard and conclusions supported by computed data. Avoid invented metrics/results. |
| DW-13 Cloud, mining, advanced dimensions, SCD, indexes and advanced architectures | The course overview explicitly lists factless facts, slowly changing dimensions, cloud warehousing and emerging trends; the broader `DW.pdf` study guide additionally covers MDM, data mining, ROLAP/MOLAP, Kimball's nine-step method, index types and several architecture variants. | Factless facts, SCD and cloud/emerging trends are course-listed, but the overview does not require implementing them in this project. MDM, mining, ROLAP/MOLAP, Kimball's method and index types are supplementary/unconfirmed in primary project scope. | Defer implementation unless the assignment/rubric, analytical need or instructor confirms value; record as optional topics rather than core scope. |

## Primary-source references by DW ID

| IDs | Source and location |
|---|---|
| DW-01–DW-03 | `Lecture#0-Data Warehouse-Introduction.pdf`: Introduction; Course Objectives; Major Areas; Week 1 (Introduction), Week 2–3 (Database Systems vs. DW / Architecture). `Lecture#1-DWIntroduction.pdf`: Heterogeneous Information Sources; Goal: Unified Access; Traditional Query-Driven Approach; Warehousing Approach and Advantages. |
| DW-04–DW-06 | `Lecture#0-Data Warehouse-Introduction.pdf`: Data Sources and Data Integration; ETL Processes; Data Warehouse Modeling; Fact and Dimension Tables; Star/Snowflake; OLAP; suggested practical component. |
| DW-07–DW-08 | `Lecture#0-Data Warehouse-Introduction.pdf`: Course Objectives (Dimensional Modeling, Facts/Dimensions, Star/Snowflake) and Week 6–8 topics. |
| DW-09–DW-10 | `Lecture#0-Data Warehouse-Introduction.pdf`: Course Objectives (OLAP operations), Week 10 (OLAP and Multidimensional Analysis), Week 11 (DW Implementation), and Major Areas. |
| DW-11–DW-12 | `Lecture#0-Data Warehouse-Introduction.pdf`: Week 12 (Metadata, Data Quality and Security), Week 13 (BI Applications), Course Objectives and suggested practical component. |
| DW-13 | Primary course-listed topics: `Lecture#0-Data Warehouse-Introduction.pdf`: Major Areas (Factless Fact Tables and Slowly Changing Dimensions; Introduction to Cloud Data Warehousing; Emerging trends). Supplementary only: `DW.pdf` and `DW_Combined_Questions.pdf` for MDM, data mining, ROLAP/MOLAP, Kimball's nine-step method, index types and detailed architecture variants. |

## Course-supported project chain

The readable overview presents a practical progression: requirements analysis → data sources → data cleaning → ETL → warehouse design/star schema → loading → SQL/OLAP analysis → BI dashboard → business insights. It also suggests a Sales DW example. For Smart Energy, the analogous analytical subject is energy consumption, but the exact fact grain, dimensions, measures, questions and source data need approval.

## Unverified assignment content

- `Assignment (1) DataWare House.pdf`: one page; image-only/OCR required. Assignment requirements, inputs, expected outputs and rubric are **UNVERIFIED**.
- `Assignment (2) DataWare house.pdf`: seven pages; all pages need OCR. Assignment requirements, dataset, schema, queries, and required report/dashboard are **UNVERIFIED**.

The ABC Retail dataset, schema, SQL examples and results in `DW.pdf` are from a study-guide/solved-project companion. They must not be represented as the content or expected output of either unreadable assignment.

## Technology status

The readable DW course overview recommends appropriate tools/technologies but does not require SQL Server. SQL Server is present in the team-authored Smart Energy plan and all three student implementation variants. Therefore SQL Server is a plausible candidate, not a confirmed academic constraint. Power BI is likewise present in the team plan and DW study materials, but is not established as mandatory by the readable course overview.

## Sources and limits

- `Lecture#0-Data Warehouse-Introduction.pdf`, course objectives, contents, weekly topics and suggested practical component.
- `Lecture#1-DWIntroduction.pdf`, readable portion on heterogeneity, query-driven integration and warehousing advantages; no visual slide review is claimed.
- `Assignment (1) DataWare House.pdf` and `Assignment (2) DataWare house.pdf`, unreadable scans; see `SOURCE_COVERAGE_AND_VERIFICATION.md`.
- `Data Warehouse Midterm Solutions (1).pdf` and `DW_Combined_Questions.pdf`, readable assessment aids; useful corroboration of basic definitions but not assignment specifications.
- `DW.pdf`, secondary study guide with extensive supplementary topics and ABC Retail example; not an official primary assignment source.
- `خطة وتوزيع مهام مشروع إدارة الطاقة الذكية (7 أيام).pdf`, student/team proposal; not a course requirement.
