# Visual Verification Addendum — Previously Scanned/Unverified Sources

> **Purpose:** The existing files in `analysis/` were preserved untouched per the non-overwrite rule. During visual inspection (rendering PDF pages and PNG diagrams directly), several previously marked `UNVERIFIED` or `PARTIAL` sources were read in full. This addendum records those verified facts with exact filenames and page numbers so subsequent architecture, presentation, and foundation work rely on complete evidence.

---

## 1. `Assignment (1) DataWare House.pdf` — Visually Verified (1 Page)

- **Course & Metadata (Page 1):** Course `CS314 — Data Warehousing`, Computer Science Department, `10 October 2026`, `4th Students`, **Prof. Dr. Farouk Ibrahim**, Due Date `15 October 2026`.
- **Type:** `Assignment#1 — Review Questions` (17 numbered lines forming 15 conceptual questions).
- **Verified Topics Assessed:**
  1. Data warehouse definition and differences from operational databases.
  2. `OLAP`, `ROLAP`, `MOLAP`, and `DSS` definitions.
  3. Data warehouse characteristics split into system functionality vs. user advantages.
  4. Multidimensional data model and its use in warehousing.
  5. `Star Schema`, `Snowflake Schema`, `Fact Constellation`, and `Data Marts`.
  6. Data warehouse index types with usage examples.
  7. Steps of building a data warehouse.
  8. Major design considerations.
  9. User functions on a data warehouse illustrated on a multidimensional sample (Roll-up, Drill-down, Slice, Dice, Pivot).
  10. Relational `VIEW` vs. Data Warehouse comparison.
  11. Difficulties in implementing a data warehouse.
  12. Ongoing issues and research problems.
  13. Master Data Management (MDM) and its relation to data warehousing.
  14. Logical data warehouses and Cisco Data Virtualization.
- **Impact on `OPEN_QUESTIONS.md`:** Resolves `OQ-01` for Assignment 1. Assignment 1 is a conceptual review sheet, not a separate coding specification; however, its vocabulary (OLAP/ROLAP, Star vs. Snowflake, warehouse indexes, view vs. warehouse, build steps) directly informs how Prof. Dr. Farouk Ibrahim evaluates oral defense and documentation.

---

## 2. `Assignment (2) DataWare house.pdf` — Visually Verified (7 Pages)

- **Title (Page 1):** `Practical Assignment Project: Data Warehousing — Design and Implementation of a Data Warehouse for a Retail Business (ABC Retail Company)`, **Prof. Dr. Farouk Ibrahim**.
- **Learning Objectives (Page 1):** Understand DW concepts/architecture; identify and integrate data sources; design a Star Schema (Fact + Dimensions); apply ETL (Extract, Transform, Load); perform OLAP operations (Roll-up, Drill-down, Slice, Dice); create analytical reports and dashboards.
- **Suggested Tools (Pages 1–2, 7):** Microsoft Excel, MySQL / SQL Server, Power BI, Talend Open Studio / Pentaho, Draw.io. Page 7 explicitly notes: *"I recommend using Excel + MySQL + Power BI as the primary practical environment."* (Confirms SQL Server is **allowed**, not strictly mandatory over MySQL, and Power BI is the professor's primary BI reference tool.)
- **Seven Required Practical Tasks (Pages 3–5):**
  - **Task 1 — Data Source Identification:** Table of operational sources, stored data types, and why integration is necessary.
  - **Task 2 — Data Warehouse Architecture:** Three-tier DW architecture diagram (Bottom: Sources + DW DB; Middle: OLAP Server; Top: Reporting & Analytical Tools).
  - **Task 3 — Star Schema Design:** Fact table (`Fact_Sales`) + 4 Dimensions (`Dim_Date`, `Dim_Customer`, `Dim_Product`, `Dim_Branch`).
  - **Task 4 — ETL Process Implementation:** Extract, Transform (remove duplicates, handle missing values, standardize dates, calculate derived measures), Load; requires workflow diagram + screenshots.
  - **Task 5 — SQL Queries:** Six business-question SQL queries.
  - **Task 6 — OLAP Operations:** Four concrete examples (Roll-up, Drill-down, Slice, Dice).
  - **Task 7 — Data Visualization Using Power BI:** Interactive dashboard with KPIs, category/branch/product comparisons, and monthly trends.
- **Official Grading Rubric (Page 6 — 100 Marks):**
  - Data source identification: **10**
  - Data Warehouse architecture: **10**
  - Star Schema design: **15**
  - ETL implementation: **20**
  - SQL queries: **15**
  - OLAP operations: **10**
  - Power BI dashboard: **15**
  - Final report and presentation: **5**
- **Bonus Activities (Page 6):** (1) Snowflake Schema comparison with Star Schema; (2) Slowly Changing Dimension (SCD Type 2); (3) Practical OLTP vs. OLAP comparison; (4) Predictive analysis using historical data.
- **Group Size (Page 7):** 3–4 students, with live demonstration of the working DW and dashboard.
- **Impact on `OPEN_QUESTIONS.md`:** Resolves `OQ-01` for Assignment 2 and substantially informs `OQ-02` (gives Prof. Farouk's exact DW practical rubric weights, alongside `Lecture#0-Data Warehouse-Introduction.pdf` Page 12). Note: Whether the professor accepts **Smart Energy** as a substitute domain for ABC Retail in Assignment 2 — or requires Smart Energy as the semester project while ABC Retail stays separate — remains a confirmation item for the instructor.

---

## 3. `Lecture 4 , 5 - Requirements Determination.pdf` — Visually Verified (All 40 Pages)

- **Previously Unverified Page 35:** Visually confirmed to be a section divider graphic reading **`FORMATIVE ASSESSMENT`** (identical graphic to slide 7 of `Assignment3-System-Requirement-Determination.pdf`). No syllabus content was hidden or lost.
- **Full Verified Structure:** Analysis Phase (p. 2), System Stakeholders & Mentcare (pp. 3–4), Requirement Definition (p. 5), 4-Type Classification Schema — Business / Stakeholder / Solution (Functional + NFR) / Transition (pp. 6–19), User vs. System Requirements (pp. 20–21), Functional vs. NFR & Imprecision/Completeness (pp. 22–25), NFR Taxonomy Tree — Product / Organizational / External (pp. 26–29), Goals vs. Verifiable NFRs & Metrics Table — Speed, Size, Ease of Use, Reliability, Robustness (pp. 30–32), E-commerce & Formative Assessment Exercises (pp. 33–39).
- **Impact on `OPEN_QUESTIONS.md`:** Fully resolves `OQ-19`.

---

## 4. Additional Visual Verifications from Overviews & Student Artifacts

- **`Lecture 0 - CourseOverview.pdf` (20 Pages):**
  - Page 13 confirms CSE242 course grading: Midterm `15`, Major Assessment `15% (Project, Assignment)`, Minor Assessment (Quiz) `10`, Final Exam `60`.
  - Page 18 lists 11 explicit student project deliverables (SRS, Use-case diagram, Architecture diagram, Class/component diagrams, Database design, Source code, Test plan/cases, CI/CD workflow, Security analysis, User/developer documentation, Final presentation/demo).
  - Page 19 lists Recommended Tools: Git & GitHub/GitLab, VS Code, UML tools, Docker, Postman, JUnit/PyTest/Jest, CI/CD platforms, Static-analysis tools, SQL/NoSQL databases, Cloud platforms.
- **`Lecture#0-Data Warehouse-Introduction.pdf` (13 Pages):**
  - Page 12 confirms Suggested Project Assessment weights: Requirements Analysis `10%`, DW Design `20%`, ETL & Data Cleaning `15%`, Database Implementation `15%`, SQL/OLAP Analysis `15%`, BI Dashboard `10%`, Final Report `10%`, Presentation & Discussion `5%`.
  - Page 13 explicitly names `Power BI Dashboard` in the recommended final project structure.
- **`Smart Energy/docs/diagrams/` PNG Inspection:**
  - `Code_Generated_Image.png`: Class Diagram (`ConsumptionRule`, `ThresholdBreachRule`, `SustainedHighConsumptionRule`, `RuleEngineService`, `NotificationSender`, `MockNotificationAdapter`, `AlertStatus`, `AlertLifecycleService`, `EnergyReadingInput & Result`). Layout defect: dashed realization line from `MockNotificationAdapter` to `NotificationSender` intersects `RuleEngineService`.
  - `Code_Generated_Image (1).png`: Sequence Diagram (`Caller/Test` → `RuleEngineService` → `Rules` → `MockNotificationAdapter` → `AlertLifecycleService`). UML defect: return arrows point left-to-right instead of right-to-left, and `Caller/Test` invokes `MockNotificationAdapter` directly instead of `AlertLifecycleService` owning notification dispatch.
  - `Code_Generated_Image (2).png`: State Machine Diagram (`OPEN` → `ACKNOWLEDGED` → `RESOLVED`, plus dashed `Direct Resolve (if allowed)`). Cleanest of the three, though file names do not match `uml-diagrams.md`.
- **Verified Synthetic CSV Snapshot (`Smart-Energy-Data-Pipeline/dataset/energy_readings.csv`):**
  - Exactly **242 data rows** (243 lines including header), synthetic data spanning `2026-12-01 00:00:00` to `2026-12-01 23:30:00` (30-minute cadence).
  - Meters: `101`, `102`, `103`, `104`, `105`, plus `999` (1 injected negative row: `voltage=-220, current_amp=-1, power_w=-220, energy_kwh=-0.5`).
  - Duplicates: 1 injected duplicate `(meter_id=101, timestamp=2026-12-01 00:00:00)`.
  - Sum of `energy_kwh` across non-negative rows (including the 1 duplicate before dedup): `163.2677 kWh` (deduplicated valid sum across 240 unique valid rows: `163.2116 kWh`).
- **Local Development Machine Verification (Apple Silicon):**
  - Architecture: `arm64` (Apple Silicon), `macOS`.
  - Currently verified installed in shell: `Python 3.9.6`, `git 2.54.0`.
  - Not currently available/accessible in standard shell: Java JDK (`Unable to locate a Java Runtime`), Maven (`mvn`), Docker (`docker`). Any setup guide must account for Apple Silicon installation and SQL Server container compatibility (e.g., Azure SQL Edge vs. SQL Server 2022 under Rosetta/Colima/OrbStack/Docker Desktop).
