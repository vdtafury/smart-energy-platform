# Open Questions and Decision Register

No answers are assumed. Priority reflects blocking impact on requirements/architecture, not a deadline.

| ID | Priority | Question / missing evidence | Why it matters | Who can resolve |
|---|---|---|---|---|
| OQ-01 | Blocker | Can readable/text copies of `Assignment (1) DataWare House.pdf` and `Assignment (2) DataWare house.pdf` be provided, or can the instructor clarify the exact task sheets? | Both DW assignments are image-only; their required datasets, SQL, schemas, analyses and reports are unknown. | User / course instructor |
| OQ-02 | Blocker | Is there an official marking rubric or project brief for ASE and DW beyond the course-overview practical component? | Distinguishes assessed deliverables from suggested topics and helps prioritize evidence. | User / instructor |
| OQ-03 | Blocker | What are the actual stakeholders and operational decisions for Smart Energy (site manager, facilities operator, administrator, analyst, etc.)? | Needed to validate roles, use cases, data ownership, alerts and reporting. | User / team / domain contact |
| OQ-04 | Blocker | Which system features are in minimum scope: site/equipment management, meters, ingestion, idempotency, alert rules, lifecycle, access isolation, reporting? | The team proposal and three student versions disagree and are not authoritative. | User / team |
| OQ-05 | Blocker | What is the DW fact grain and what does each measure mean (interval consumption vs cumulative register, units, aggregation rules)? | Wrong grain/semantics causes invalid totals and misleading dashboards. | User / domain contact / instructor |
| OQ-06 | High | Is tariff/cost calculation in scope? If yes, how do effective dates, currency and site-specific tariffs work? | The management schema includes tariff/cost but has no verified source/process; cost may be out of scope. | User / domain contact |
| OQ-07 | High | What timestamp semantics are required: UTC or local time, offset retention, daylight-saving handling, precision and late-arriving readings? | Current sources use naive timestamps and different precision; dimension keys can lose information. | User / team / instructor |
| OQ-08 | High | Which quality problems must be accepted, corrected, quarantined or deduplicated, and what is the authoritative duplicate key? | Determines API idempotency, ETL policy, audit, reconciliation and test cases. | User / domain contact |
| OQ-09 | High | What freshness is expected for operational alerts and analytics: immediate, periodic batch, or demo-only? | Chooses extraction cadence and whether batch is sufficient; streaming is not assumed. | User / team |
| OQ-10 | High | What analytical questions/KPIs must reports answer, and who approves their definitions? | Determines dimensions, measures, SQL, dashboard and success criteria. | User / analyst / instructor |
| OQ-11 | High | Must SQL Server specifically be used, or is it just in the team plan/student examples? Which SQL Server edition/runtime is acceptable? | Course overview does not make SQL Server mandatory; Apple Silicon container compatibility must be verified. | Instructor / user |
| OQ-12 | High | Is Power BI required and available to the team/professor, or are SQL/other BI outputs acceptable? | Affects reporting evidence and reproducible demo environment. | Instructor / user |
| OQ-13 | High | What are authentication, authorization and site-isolation rules, including admin provisioning and role lifecycle? | Existing management README assumes roles from an incomplete FR picture; security tests are plans only. | User / domain contact |
| OQ-14 | Medium | Which process/team method and version-control collaboration workflow will the actual team use? | Course expects collaboration/version-control evidence; old plan's fixed schedule/branch conventions are not binding. | User / team |
| OQ-15 | Medium | Which CI environment is available (GitHub Actions or other), and should integration tests provision a database? | Avoids configuring checks that cannot be run or verified. | User / team |
| OQ-16 | Medium | Can the instructor confirm which of the broad overview topics (cloud, distributed systems, patterns, cost/metrics) are expected in the project versus exam-only? | Prevents overbuilding and supports curriculum-first prioritization. | Instructor |
| OQ-17 | Medium | Are the extracted directories authoritative copies of the ZIP archives, or were they changed after extraction? | Needed to make later component-specific reuse decisions. | User / prior contributors |
| OQ-18 | Medium | Are any sample datasets professor-provided or approved, or are all current CSV files synthetic student examples? | Controls provenance and what can be claimed as real data/results. | User / instructor |
| OQ-19 | Medium | Can the exact page 35 content of `Lecture 4 , 5 - Requirements Determination.pdf` be supplied in accessible form? | Current primary lecture is only partially verified; cannot certify complete course coverage. | User / instructor |

## Decisions that must not be made yet

- Canonical codebase selection or merging any student submission.
- Technology/version lock, database topology, migration tool, ETL cadence or BI tool.
- Final feature baseline, fact grain, dimensions, KPIs or alert thresholds.
- Deployment architecture, cloud use, microservices, broker/streaming or custom presentation frontend.

Resolve source gaps and requirements first; record significant future decisions with alternatives and rationale.
