# Presentation Storyboard — Guided Experience + Deep-Dive Drills

> **Format:** 6 sequential storytelling chapters for the executive overview, followed by 3 optional live deep-dive stations if Prof. Dr. Farouk Ibrahim asks technical questions during Q&A. (Zero fixed time durations attached.)

---

## Part A — The Guided Storyboard

### Screen 1: Problem Statement & Dual-Course Value Proposition
- **What the Professor Sees:**
  - Split opening visual (clean two-column layout, zero clutter):
    - **Left — The Real-World Problem:** Industrial/commercial facilities generate continuous smart-meter readings across multiple sites and equipment. Operations need instant anomaly detection and access-isolated control, while management needs historical trend analysis, peak-hour visibility, and cost accountability — without heavy reporting slowing down live ingestion.
    - **Right — Our Unified Solution:** One **Smart Energy Management System** uniting **ASE (Operational OLTP System)** + **DW (Analytical OLAP Platform)** around a single governed data lifecycle.
  - Compact dual badge bar showing the two courses (`CSE242 / ASE` + `CS314 / DW`) and the core architectural principle: *Operational reliability feeds analytical truth.*
- **What It Communicates:** Why two courses belong in one coherent architecture instead of two artificial toy projects.

---

### Screen 2: Unified End-to-End Architecture Map
- **What the Professor Sees:**
  - One horizontal interactive SVG architecture diagram with three color-coded bands:
    1. **Operational Layer (ASE — Blue):** Sites/Equipment/Meters CRUD + Role-Based Site Isolation (`op.*`) + Timestamped Reading Ingestion API (`Idempotent`) + Extensible Rule Engine (`Strategy Pattern`) + Alert State Machine (`OPEN → ACKNOWLEDGED → RESOLVED`) + Mock Notification Adapter (`Adapter Pattern`).
    2. **Integration & Quality Seam (Amber):** Controlled Incremental Extraction (`Watermarks`) → Staging → Cleansing/Normalization → Data Quality Gate (`dw.Quarantine`) + Reconciliation (`dw.ReconciliationRuns`).
    3. **Analytical Layer (DW — Teal):** Star Schema (`FactEnergyConsumption` + Conformed Dimensions) → SQL OLAP (`Roll-up`, `Drill-down`, `Slice`, `Dice`) → Analytical Dashboard.
  - **Progressive Disclosure:** Clicking any box opens a compact side drawer displaying the exact course concept, requirement IDs, and test/artifact proof.
- **What It Communicates:** System boundaries, OLTP vs. OLAP separation, contract-first handoff, and zero confusion between operational tables and warehouse facts.

---

### Screen 3: Interactive 3-Reading Data Journey
- **What the Professor Sees:**
  - A step-through visual trace (with 3 selectable tracks: **Valid Reading**, **Duplicate Retry**, **Corrupt Negative Reading**) showing a real JSON/CSV payload moving stage-by-stage across the horizontal pipeline:
    - **Stage 1 (Ingestion & Idempotency):** Valid reading gets `201 Created`; duplicate retry gets idempotent duplicate response without creating a second row; invalid negative reading gets rejected (`400 Bad Request`) or quarantined (`NEGATIVE_KWH`) if arriving via raw batch feed.
    - **Stage 2 (Rules & Alert Lifecycle):** High-consumption valid reading triggers `ThresholdBreachRule` → Alert opens (`OPEN`) → Notification logged via `MockNotificationAdapter` → Operator acknowledges (`ACKNOWLEDGED`) → Resolves (`RESOLVED`).
    - **Stage 3 (ETL, Quality & Reconciliation):** Batch ETL extracts readings after last watermark → validates & resolves surrogate keys → loads valid rows into Fact table, routes bad rows to `dw.Quarantine`, and writes a balanced `MATCHED` / `REVIEW_NEEDED` audit row in `dw.ReconciliationRuns` (`Source = Loaded + Quarantined`).
- **What It Communicates:** Operational events become governed analytical facts with zero silent data loss and provable data quality.

---

### Screen 4: Star Schema & Dimensional Modeling Inspector
- **What the Professor Sees:**
  - A crisp interactive Star Schema diagram (not a tangled auto-generated ERD):
    - Center: **Fact Table (`dw.FactEnergyConsumption`)** with explicit **Grain Banner** (*e.g., 1 row = 1 accepted meter reading interval — pending final grain approval in OQ-05*), surrogate FKs, and additive/semi-additive measures.
    - Surrounding Conformed Dimensions: `DimDate`, `DimTime`, `DimSite`, `DimEquipment`, `DimMeter` (plus `DimTariff` if cost scope is approved).
  - Hovering or clicking any dimension reveals its hierarchy (e.g., `Year → Quarter → Month → Day`) and which OLAP operations (`Roll-up`, `Drill-down`, `Slice`, `Dice`) traverse it.
  - Toggle button: **"Why Star over Snowflake?"** — 3-row trade-off card directly echoing Prof. Farouk's Lecture 6 / Assignment 2 Bonus #1.
- **What It Communicates:** Mastery of Kimball dimensional modeling, grain definition, surrogate keys, and star-vs-snowflake trade-offs.

---

### Screen 5: Analytical Dashboard & OLAP Insights
- **What the Professor Sees:**
  - Either live **Power BI** (on Windows/Power BI Service) or the **SQL-Backed Analytical View** displaying:
    - 4 KPI headline cards (Total Consumption `kWh`, Peak Demand `kW`, Active Alerts / Quarantine Rate `%`, Estimated Cost if in scope).
    - Consumption by Site & Equipment (bar chart), Time-of-Day / Peak-Hour Profile (line/area chart), and Reconciliation / Data Quality Summary strip.
  - One live interactive filter demonstration: **Slice** to a single Site → **Drill-down** from Month/Day to Hour → immediately highlights peak load window and the equipment driving it.
- **What It Communicates:** Raw meter rows converted into actionable managerial decisions (matching `Lecture#0` p. 13: *Business Problem → ... → BI Dashboard → Business Insights*).

---

### Screen 6: Curriculum-to-Implementation Evidence Matrix
- **What the Professor Sees:**
  - A single clean closing board split into **ASE (Prof. Farouk)** and **DW (Prof. Farouk)** columns, listing the major taught concepts (Requirements & Verifiable NFRs, Balanced DFDs, OO & Patterns, EP/BVA & State Testing, CI/CD & Security | OLTP vs OLAP, 3-Tier Architecture, Star Schema & Grain, ETL & Data Quality, SQL OLAP & BI), each paired with a clickable proof badge (`Diagram`, `Code`, `SQL`, `Test Report`) and honest status indicator.
- **What It Communicates:** *"Everything you taught us in both courses is visibly, traceably, and verifiably applied in this single system."*

---

## Part B — Optional Live Q&A Deep-Dive Stations (On Professor's Request)

| Trigger Question from Professor | Station to Open Immediately | What We Demonstrate Live |
| :--- | :--- | :--- |
| *"Show me the API working and how you prevent duplicates / unauthorized access."* | **Station 1: Live Swagger UI / Postman** | Authenticate as `SITE_USER` (blocked from Site B → `403`), submit valid reading (`201`), replay identical reading (idempotent duplicate), trigger alert and transition `OPEN → ACKNOWLEDGED → RESOLVED`. |
| *"Show me your DFD balancing, verifiable NFRs, and EP/BVA tests."* | **Station 2: ASE Artifacts & Test Runner** | Show balanced Context + Level-0 DFD (with explicit in/out counts), Verifiable NFR table (`number + unit + condition`), and live JUnit/PyTest execution covering EP/BVA boundaries (`-0.01`, `0`, `threshold`, `threshold+0.01`) and alert state transitions. |
| *"Show me the SQL queries, OLAP operations, and how bad rows are handled."* | **Station 3: SQL Server & ETL Console** | Run ETL batch on synthetic dataset containing valid + duplicate + negative rows; inspect `dw.Quarantine`, `dw.EtlWatermarks`, `dw.ReconciliationRuns`, and execute `GROUP BY ROLLUP` / `GROUPING SETS` queries. |
