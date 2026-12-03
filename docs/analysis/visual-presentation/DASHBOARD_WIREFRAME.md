# Analytical Dashboard Wireframe & Information Hierarchy

> **Purpose:** Define a clean, executive-grade layout for the Data Warehouse analytical dashboard (Power BI primary target + macOS-compatible fallback view) aligned with Prof. Dr. Farouk Ibrahim's DW evaluation criteria (`Lecture#0` pp. 12–13; `Assignment (2)` p. 5).  
> **Data Honesty Notice:** No analytical metrics are invented here. Exact SQL views and dashboard bindings remain **`PLANNED`** until the canonical Star Schema, Fact grain (`OQ-05`), and KPI definitions (`OQ-10`) are approved and populated.

---

## 1. Visual Hierarchy & Grid Layout (16:9 Projector-Optimized)

Designed as a **single primary executive page** (with 1 optional drill-through page for Data Quality & Reconciliation) — maximum 4 KPI cards and 4 analytical visuals to avoid student-template clutter.

```text
+===================================================================================+
| SMART ENERGY ANALYTICS — DATA WAREHOUSE DASHBOARD         [Data Status: PLANNED]  |
| Slicers: [ Date Range v ]  [ Site v ]  [ Equipment Type v ]  [ Day Period v ]     |
+===================================================================================+
| [ KPI 1: Total Energy ]  [ KPI 2: Peak Power  ]  [ KPI 3: Avg / Interval ] [ KPI 4: Est. Cost* ]
|   ___.__ kWh               ___.__ kW               ___.__ kWh              ___ EGP / Quality %
|   (Source: Fact table)     (Source: Fact table)    (Source: Fact table)    (*If Tariff in scope)
+===================================================================================+
|                                        |                                          |
|  [ CHART 1: Consumption by Site ]      |  [ CHART 2: Hourly / Time-of-Day Load ]  |
|  Horizontal Bar Chart (Ranked)         |  Line Chart (00:00 -> 23:00)             |
|  Answers: Which site consumes most?    |  Answers: When are peak demand hours?    |
|  OLAP: Slice / Roll-up by Site         |  OLAP: Drill-down Day -> Hour            |
|                                        |                                          |
+----------------------------------------+------------------------------------------+
|                                        |                                          |
|  [ CHART 3: Top Equipment Consumers ]  |  [ CHART 4: Site x Period Matrix ]       |
|  Clustered Bar / Table (Top N)         |  Heatmap / Pivot Matrix                  |
|  Answers: Which machines drive load?   |  Answers: Where & when do peaks occur?   |
|  OLAP: Dice (Site x Equipment Type)    |  OLAP: Pivot (Sites as rows, Periods col)|
|                                        |                                          |
+========================================+==========================================+
| DATA GOVERNANCE STRIP (dw.ReconciliationRuns + dw.Quarantine)                     |
| Last Watermark: [timestamp] | Loaded Rows: [N] | Quarantined: [Q] | Status: [OK]  |
+===================================================================================+
```

---

## 2. Information Hierarchy & Data-Source Bindings

Every visual traces directly to a planned canonical Data Warehouse view (`dw.vw_*`) rather than querying raw operational tables (`op.*`):

| Slot | Visual Component | Business Question Answered | Planned DW View / Source Tables | OLAP Operation Demonstrated | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Filter Bar** | Slicers (`Date`, `Site`, `Equipment Type`, `DayPeriod`) | Interactive filtering across business dimensions | `dw.DimDate`, `dw.DimSite`, `dw.DimEquipment`, `dw.DimTime` | **Slice** (1 dimension) & **Dice** (multi-dimension) | `PLANNED` |
| **KPI 1** | Total Energy Consumption (`kWh`) | How much total energy was consumed in the selected window? | `dw.vw_EnergyKpiSummary` ← `dw.FactEnergyConsumption` | Aggregation (`SUM`) | `PLANNED` |
| **KPI 2** | Peak Demand (`kW`) | What was the maximum observed power load? | `dw.vw_EnergyKpiSummary` ← `dw.FactEnergyConsumption` | Aggregation (`MAX`) | `PLANNED` |
| **KPI 3** | Active Meters / Valid Readings Count | How complete is the telemetry coverage? | `dw.vw_EnergyKpiSummary` ← `dw.FactEnergyConsumption`, `dw.DimMeter` | Coverage metric (`COUNT` / `COUNT DISTINCT`) | `PLANNED` |
| **KPI 4** | Estimated Energy Cost *(or Data Quality Pass Rate `%` if Tariff is deferred per `OQ-06`)* | What is the financial impact (or ingestion trustworthiness)? | `dw.FactEnergyConsumption` + `dw.DimTariff` *(or `dw.ReconciliationRuns`)* | Derived measure / Governance KPI | `PLANNED` (conditional on `OQ-06`) |
| **Chart 1** | Consumption by Site (Horizontal Bar) | Which sites account for the highest energy usage? | `dw.vw_ConsumptionBySite` (`Fact` ⋈ `DimSite` ⋈ `DimDate`) | **Roll-up** (Equipment → Site) | `PLANNED` |
| **Chart 2** | Consumption Profile by Hour / DayPeriod (Line) | When do daily consumption peaks occur? | `dw.vw_HourlyLoadProfile` (`Fact` ⋈ `DimTime` ⋈ `DimDate`) | **Drill-down** (`Month → Day → DayPeriod → Hour`) | `PLANNED` |
| **Chart 3** | Top Equipment Consumers (Ranked Bar / Table) | Which specific equipment units consume the most energy? | `dw.vw_ConsumptionByEquipment` (`Fact` ⋈ `DimEquipment` ⋈ `DimSite`) | **Dice** (Specific Site × Equipment Type) | `PLANNED` |
| **Chart 4** | Site × DayPeriod Consumption Matrix (Pivot) | How does each site behave across Night / Morning / Afternoon / Evening? | `dw.vw_SitePeriodPivot` (`Fact` ⋈ `DimSite` ⋈ `DimTime`) | **Pivot / Rotate** | `PLANNED` |
| **Footer Strip** | ETL Health & Reconciliation Banner | Can management trust the numbers shown above? | `dw.vw_EtlGovernanceStatus` ← `dw.EtlWatermarks`, `dw.ReconciliationRuns`, `dw.Quarantine` | Data Quality & Lineage Proof | `PLANNED` |

---

## 3. Optional Page 2 (Drill-Through): Data Quality & Operational Alerts Audit

Opened only if the professor asks about data quality, quarantine handling, or alert correlation:
- **Quarantine Breakdown Bar Chart:** Count of rejected rows by `RejectionReasonCode` (`NEGATIVE_KWH`, `DUPLICATE_READING`, `INVALID_TIMESTAMP`, `UNKNOWN_METER`) from `dw.Quarantine`.
- **Reconciliation Run History Table:** Last 5 ETL runs from `dw.ReconciliationRuns` showing `BatchId`, `SourceRecordCount`, `TargetFactCount`, `QuarantineCount`, `CountDiff`, `KwhDiff`, and `Status`.
- **Alert Summary Panel (Clearly Labeled Operational Context):** Count of `OPEN` / `ACKNOWLEDGED` / `RESOLVED` alerts by severity (only if approved to surface operational alert metrics alongside DW governance, with a clear boundary label so OLTP and OLAP are never conflated).

---

## 4. Reference Data Baseline Note

The existing synthetic CSV in `Smart-Energy-Data-Pipeline/dataset/energy_readings.csv` contains only **242 rows** across 5 valid meter IDs (`101`–`105`) and 1 invalid meter (`999`) for a single date (`2026-12-01`) with **no Site, Equipment, or Tariff mapping**. It is **insufficient** to power Charts 1, 3, and 4 or multi-day/monthly Drill-down. A canonical synthetic dataset generator (multi-site, multi-equipment, multi-week, seeded deterministically, explicitly labeled `SYNTHETIC`) is required during the implementation phase to make every chart above meaningful and verifiable.
