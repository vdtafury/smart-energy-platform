# Visualization Architecture — Interactive Presentation Layer

> **Scope:** Architectural blueprint for a **lightweight, decoupled presentation and demonstration layer** that sits alongside (never replaces) Swagger UI, Postman, SQL OLAP queries, and Power BI.  
> **Constraint:** Planning artifact only. No frontend or visualization code is implemented in this phase.

---

## 1. Architectural Principle: Separation of Demo Shell from Production MVP

Per the project MVP scope, the operational software system does **not** require a full custom CRUD web application (Swagger UI + Postman satisfy operational API demonstration). However, Swagger UI alone cannot visually explain:
- How the ASE operational layer connects to the DW analytical layer.
- How a single reading moves through validation, rules, alerts, ETL, quarantine, reconciliation, and dimensional loading.
- How each component maps to Prof. Dr. Farouk Ibrahim's lecture concepts.

Therefore, the presentation layer is designed as a **thin, zero-backend-coupling Presentation Shell** (`presentation/` inside the canonical repository) that consumes **static architecture/curriculum metadata** plus **read-only verified snapshots or live local API/SQL exports**.

```text
+-------------------------------------------------------------------------+
|                    PROFESSOR PRESENTATION EXPERIENCE                    |
+-------------------------------------------------------------------------+
|                                                                         |
|  [1] Interactive Walkthrough Shell (Local HTML/CSS/JS + SVG/Mermaid)    |
|      |-- View 1: Split-Brain System Architecture Map (ASE | ETL | DW)   |
|      |-- View 2: 3-Reading Data Journey Stepper (Valid / Dup / Bad)     |
|      |-- View 3: Interactive Star Schema & Grain Inspector              |
|      |-- View 4: Academic Concept-to-Artifact Traceability Matrix       |
|                                                                         |
|  [2] Live Operational Demo Tools       [3] Analytical BI Layer          |
|      |-- Swagger UI (OpenAPI)              |-- Power BI (.pbix / Web)   |
|      |-- Postman Collection                |-- Verified SQL OLAP Views  |
|      |-- Automated Test Reports            |-- Fallback Local Charts    |
+-------------------------------------------------------------------------+
         |                                            |
         v (Read-Only / Live Demo)                    v (Read-Only Views)
+-----------------------------+            +------------------------------+
|  Operational API (ASE)      |   ETL ->   |  Data Warehouse (DW)         |
|  op.* Schema                |            |  dw.* Star Schema & Views    |
+-----------------------------+            +------------------------------+
```

---

## 2. Core Visual Components & Relationships

| Component ID | Component Name | Visual Format | Inputs / Data Source | Interactive Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `VIS-01` | **System Architecture Map** | Custom clean SVG (3 horizontal zones: Operational / Integration / Analytical) | `architecture-nodes.json` (metadata + status badges) | Click any node → slide-over inspector showing responsibility, inputs/outputs, course lecture reference, and status (`Implemented` / `Planned` / `Simulated`). |
| `VIS-02` | **Data Journey Stepper** | Synchronized flow highlight + payload inspector panel | Verified sample JSON/CSV fixtures (clearly tagged `SYNTHETIC`) + actual API/ETL responses once implemented | Step forward/back (`Step 1..7`) across 3 selectable scenarios: `Valid Peak`, `Duplicate Retry`, `Negative/Corrupt`. Highlights active node and transforms payload live. |
| `VIS-03` | **Star Schema Inspector** | Clean star-layout SVG (`Fact` center, `Dims` radial) | `star-schema-metadata.json` synced with canonical DDL | Click Fact → shows Grain + Measures; click any Dimension → shows Attributes + Hierarchy + Sample OLAP query (`Roll-up`/`Drill-down`/`Slice`/`Dice`). Includes Star vs. Snowflake toggle card. |
| `VIS-04` | **Operational Snapshot Panel** | Compact tabular/state view (Sites, Meters, Alert Lifecycle State Machine) | Live read-only API call (when backend running) OR labeled captured JSON snapshot | Displays live alert state machine (`OPEN → ACKNOWLEDGED → RESOLVED`) and role-isolation contrast (`ADMIN` vs `SITE_USER`). |
| `VIS-05` | **Analytical Dashboard** | Primary: **Power BI** (`.pbix` connected to `dw.*` SQL Views). Secondary/macOS fallback: lightweight chart panel (`Chart.js` / `ECharts`) reading verified exported SQL OLAP JSON/CSV. | `dw.vw_*` analytical SQL views (once implemented) | Slicers for Date/Time Period, Site, Equipment; cross-filtering KPIs and peak-hour trend chart. |
| `VIS-06` | **Academic Traceability Board** | Filterable two-track table (ASE vs. DW) | `curriculum-mapping.json` synced with `UNIFIED_REQUIREMENTS_MATRIX.md` | Filter by Course (`ASE` / `DW` / `Cross-Course`) or Status; clicking any row highlights the corresponding node on `VIS-01`. |

---

## 3. Progressive Disclosure Design Rules

To prevent cognitive overload during a guided walkthrough:
1. **Level 0 (Default Screen):** Shows only the headline narrative + 1 primary diagram (at most 8–10 labeled nodes). No raw SQL, no raw JSON, no wall of text.
2. **Level 1 (Click / Hover Inspector):** Clicking a node opens a single right-hand drawer (max 280–340px wide) showing concise metadata: Purpose, Academic Concept, Requirement ID, Implementation Status.
3. **Level 2 (Deep-Dive Evidence):** A single "View Proof" button jumps to the real artifact (Swagger endpoint, SQL query, DFD/UML diagram, or JUnit/PyTest report).

---

## 4. Truthfulness & Synchronization Guardrails

1. **No Hardcoded Fake Results:** Analytical KPIs and chart figures must **only** be populated from either:
   - Executed SQL queries against the canonical `dw.*` schema (labeled `VERIFIED FROM CANONICAL DW`), or
   - Clearly watermarked `SYNTHETIC DEMO FIXTURE` datasets when demonstrating pre-production flows.
2. **Explicit Status Badges:** Every component in `VIS-01` and `VIS-06` reads its status (`IMPLEMENTED`, `PLANNED`, `SIMULATED`) from a single JSON manifest updated only after tests pass — preventing visual drift from actual code.
3. **Cross-Platform Demo Resilience (macOS + Windows):** Because the developer machine is an **Apple Silicon Mac** (where Power BI Desktop does not run natively), the HTML/SVG walkthrough shell works identically offline in any browser on macOS or Windows, while Power BI is prepared via clean `dw.vw_*` SQL Views for Windows / Power BI Service presentation.
