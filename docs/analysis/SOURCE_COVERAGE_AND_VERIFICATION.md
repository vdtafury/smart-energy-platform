# Source Coverage and Verification Register

> **Later verification supersedes the initial scan limitations below.** `VISUAL_VERIFICATION_ADDENDUM.md` records direct visual inspection of both DW assignments, Lecture #0 assessment pages, the requirements lecture, and other artifacts. In particular, Assignment 1 and Assignment 2 are no longer unverified; Assignment 2’s seven tasks and 100-mark rubric are known. The initial register is retained for provenance, while `DATA_WAREHOUSE_REQUIREMENTS.md` uses the later verified evidence.

## Reading/verification method

PDF text was read through the available document-reading capability; directory/source listings and selected Markdown/Java/Python/SQL/config files were read without editing. The prior blocked terminal command was not retried or bypassed. Scanned pages are explicitly marked unverified. No application build, test, SQL execution, container run, OCR, or visual diagram inspection was performed in this discovery.

## Primary course material

| Source | Coverage result | Confidence / limitation |
|---|---|---|
| `Lecture 0 - CourseOverview.pdf` | Text extracted across 229 lines. Includes objectives, modules, weekly practical plan and practical-project outputs. | Readable textual extraction. It is a course overview; exact project marking rubric not supplied. |
| `Lecture 1 -ObjectOrientedConcepts.pdf` | Text extracted across 239 lines on structured vs OO, abstraction, encapsulation, inheritance, polymorphism, classes, access, abstract classes and method polymorphism. | Text extraction available; not visually inspected. |
| `Lecture 3 -  System modelling DFD.pdf` | Text extracted across 288 lines, including DFD definitions, symbols/rules, context/Level-0/Level-1/n, balancing, guidelines, gap analysis, and assignment examples. | Readable text; diagrams were not visually inspected. |
| `Lecture 4 , 5 - Requirements Determination.pdf` | Extraction failed: page 35 of 40 requires OCR. | **PARTIAL / NOT FULLY VERIFIED.** No complete primary-lecture claim. Available secondary `ASE.pdf` maps requirements concepts to lecture slides, but does not certify unreadable page content. |
| `Lectures-5 , 6 -System-Testing.pdf` | Text extracted across 301 lines: V&V, static/dynamic, testing principles/levels/types, test design, defect lifecycle. | Readable textual extraction; diagrams not visually inspected. |
| `Lecture#0-Data Warehouse-Introduction.pdf` | Text extracted across 130 lines: objectives, topics, weekly plan, suggested project pipeline. | Readable; no visual review. Suggested Sales project is an example, not a mandated Smart Energy brief. |
| `Lecture#1-DWIntroduction.pdf` | Text extracted across 74 lines covering integration, heterogeneity, query-driven approach and warehousing advantages. | Available text is partial in subject matter; no page count/visual review established, so do not claim every slide/topic was visually checked. |

## Assignments and assessment aids

| Source | Coverage result | Status |
|---|---|---|
| `Assignments-1-and-2-System-Modeling-II.pdf` | Text extracted across 21 lines with context/Level-0 requirements for Online Shopping and University Registration. | Readable and used in ASE mapping. |
| `Assignment3-System-Requirement-Determination.pdf` | Text extracted across 76 lines: e-commerce scenario, vague and measurable NFRs, NFR classification, functional/NFR classification, hospital requirement exercises. | Readable and used in mapping; page numbers not surfaced by extraction. |
| `Assignment (1) DataWare House.pdf` | Single page requires OCR. | **UNVERIFIED**: assignment instructions, inputs/outputs and grading criteria unknown. |
| `Assignment (2) DataWare house.pdf` | All 7 pages require OCR. | **UNVERIFIED**: scenario, dataset, schema, ETL, SQL, report and submission requirements unknown. |
| `Mid & Quiz .pdf` | Pages 4–14 of 14 require OCR. | **PARTIAL**: assessment content from those pages is unverified. It is supplementary, not a substitute for syllabus/assignment source. |
| `Data Warehouse Midterm Solutions (1).pdf` | Text extracted across 70 lines: DW definitions, data quality, ETL, schema and midterm Q&A. | Readable solved assessment aid, not an assignment brief or official project spec. |
| `DW_Combined_Questions.pdf` | Text extracted across 141 lines: study-guide and midterm T/F/MCQ questions. | Readable supplementary question bank; not a project rubric. |
| `00SE_Question_Bank_Solved.pdf` | Text extracted across 372 lines: process models, UML, requirements, testing and case studies. | Readable secondary question bank; do not elevate topics beyond primary course evidence. |
| `ASE.pdf` | Text extracted as a 707-line study guide covering OO, DFD, requirements, testing and assignments. | Secondary study guide; contains supplemental explanations and may include author-enhanced answers. Not authoritative where primary sources conflict or are inaccessible. |
| `DW.pdf` | Text extracted as a 995-line study guide with lectures 0–8, ABC Retail example, SQL/OLAP and additional advanced topics. | Secondary study guide/companion. ABC Retail results and advanced topics are not proof of the unreadable DW assignment requirements. |

## Project planning and implementation artifacts

| Source / folder | Coverage result | Status |
|---|---|---|
| `خطة وتوزيع مهام مشروع إدارة الطاقة الذكية (7 أيام).pdf` | Text extracted across 76 lines; includes dual-course concept, team tracks, feature IDs, SQL Server/Java/Python/Power BI proposals, sample dataset and a fixed schedule. Arabic RTL text is partly reversed/interleaved in extraction. | Team-authored proposal, not professor requirement. Schedule excluded by user direction. Exact ambiguous Arabic/FR wording should be confirmed before using as requirement. |
| `Smart Energy.zip` and `Smart Energy/` | Archive listing plus selected Java, SQL and documentation inspected. | Reference submission only. Contains build output. No tests or SQL run. |
| `Smart-Energy-Data-Pipeline-SQLServer.zip` and `Smart-Energy-Data-Pipeline/` | Archive listing and selected API/ETL/schema/config/tests/data/mapping inspected. | Reference submission only. CSV content visibly includes half-hour values and duplicate/negative examples. No tests, API, Docker or SQL run. |
| `Smart_Energy_Management_Project.zip` and `smart-energy-management/` | Archive listing and selected Spring/security/SQL/schema/docs inspected. | Reference submission only. No tests or SQL run. |

## Other workspace content

The workspace also contains course PDFs/question banks and the three extracted code trees above. The initial root inspection found no `analysis/` directory and no canonical project Git repository. No file has been modified during discovery before this report set.

## Explicitly not verified

- Text/visual content of scanned pages listed above.
- Exact DW assignment expectations or grading rubric.
- Whether the extracted directories are byte-identical to their ZIPs.
- Whether student code compiles or runs in the current environment.
- Whether SQL scripts execute successfully or schemas are compatible with one another.
- Whether prior build reports represent the current source state.
- Any analytical metric/result from the current energy CSV.
- Diagram images or their semantic correctness.
