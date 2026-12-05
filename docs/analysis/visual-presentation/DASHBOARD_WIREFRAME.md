# Analytical Dashboard Wireframe & Information Hierarchy

> **Purpose:** Define the executive layout for the Data Warehouse analytical dashboard (Power BI primary target + SQL-backed web fallback), aligned with the DW evaluation criteria (`Lecture#0` pp. 12–13; `Assignment (2)` p. 5).
>
> **Implementation status:** The editable PBIP/PBIR/TMDL source now exists at [`data-platform/analytics/powerbi/SmartEnergy.pbip`](../../../data-platform/analytics/powerbi/SmartEnergy.pbip), with two report pages, DAX measures, and the visual bindings below. Static source and PostgreSQL acceptance checks have run. **Power BI Desktop open/refresh/render, a saved `.pbix`, screenshots, and Service publication remain unverified.** The web route is a separate executed SQL snapshot, not a Power BI render.
>
> **Data honesty:** Metrics below are tied to the canonical synthetic batch `DW-LOCAL-10K-20261203-A`; they are not physical-meter or live-grid measurements.

---

## 1. Visual hierarchy & grid layout (16:9 projector-optimized)

The PBIP uses a 1280 × 720 canvas with a shared Smart Energy theme. The primary page has four KPI cards and four analytical visuals; the second page makes data quality and lineage auditable.

```text
+===================================================================================+
| SMART ENERGY ANALYTICS · SYNTHETIC · IMPORT · UTC                                |
| Slicers: [Date v] [Site v] [Equipment Type v] [Day Period v] [Tariff v]          |
+===================================================================================+
| [Total Energy]       [Total Cost]         [Peak Demand]       [Peak Cost Share]   |
| 66,107.8070 kWh      167,075.49 EGP       88.1781 kW          62.21%              |
+===================================================================================+
| [Energy & Cost by Site]                  | [Hourly Load by Tariff]                |
| Ranked bar · site roll-up                | Line · hour × PEAK/OFF_PEAK/STANDARD    |
+------------------------------------------+-----------------------------------------+
| [Equipment Energy & Cost Ranking]        | [Site × Day Period Matrix]              |
| Ranked bar · equipment hotspot           | Pivot · Night/Morning/Afternoon/Evening  |
+===================================================================================+
| PAGE 2 · DATA QUALITY & RECONCILIATION                                           |
| [Source] [Facts] [Quarantine] [Quality] [CountDiff] [KwhDiff]                     |
| Reconciliation table | Quarantine by reason | Status / batch / load evidence      |
+===================================================================================+
```

## 2. Implemented visual bindings

Every Power BI visual references model tables/columns/measures in the TMDL/PBIR source. The model imports `dw.*` tables only; the `dw.vw_*` views remain SQL acceptance and web-fallback evidence.

| Slot | Visual component | Business question | PBIP binding | OLAP operation |
| :--- | :--- | :--- | :--- | :--- |
| Filter bar | Five slicers | Which slice of the governed snapshot is being viewed? | `dim_date[full_date]`, `dim_site[site_name]`, `dim_equipment[equipment_type]`, `dim_time[day_period]`, `dim_tariff[tariff_type]` | Slice / dice |
| KPI 1 | Total Energy | How much energy was consumed? | `Measures[Total Energy (kWh)]` = `SUM(fact[energy_consumed_kwh])` | SUM |
| KPI 2 | Total Cost | What is the tariff-derived financial impact? | `Measures[Total Cost (EGP)]` = `SUM(fact[cost_amount_egp])` | SUM |
| KPI 3 | Peak Demand | What was the maximum observed interval power? | `Measures[Peak Demand (kW)]` = `MAX(fact[power_w]) / 1000` | MAX |
| KPI 4 | Peak Tariff Cost Share | How exposed is cost to peak tariff? | `Measures[Peak Tariff Cost Share]` using `dim_tariff[tariff_type] = "PEAK"` | Derived measure |
| Chart 1 | Energy & Cost by Site | Which sites consume most and cost most? | Rows `dim_site[site_name]`; values `Total Energy (kWh)` and `Total Cost (EGP)` | Roll-up |
| Chart 2 | Hourly Load by Tariff | When does the load peak? | Axis `dim_time[hour_num]`; legend `dim_tariff[tariff_type]`; value `Total Energy (kWh)` | Drill-down / trend |
| Chart 3 | Equipment Energy & Cost Ranking | Which assets dominate consumption and cost? | Category `dim_equipment[equipment_name]`; values `Total Energy (kWh)` and `Total Cost (EGP)`; descending energy sort | Dice / ranking |
| Chart 4 | Site × Day Period Matrix | Where and when do peaks occur? | Rows `dim_site[site_name]`; columns `dim_time[day_period]`; value `Total Energy (kWh)` | Pivot |
| Quality cards | Source/facts/quarantine/quality/differences | Can the numbers be trusted? | `reconciliation_runs`, `fact_energy_consumption`, `quarantine`, and DAX measures | Governance |
| Quality table | Reconciliation run | Did source equal facts + quarantine? | Batch, UTC window, status, source/fact/quarantine counts, CountDiff, KwhDiff | Lineage / reconciliation |
| Quality chart | Quarantine by reason | Which cleansing failures need action? | `quarantine[rejection_reason_code]`; `Quarantine Rows (Loaded)` | Quality audit |

## 3. Page 2 — Data Quality & Reconciliation

The second PBIP page is an evidence page, not an operational alert feed:

- Six cards: Source Rows, Valid Fact Rows, Quarantined Rows, Quality Pass Rate, Count Difference, and kWh Difference.
- Reconciliation table: batch, window start/end (UTC), status, source/fact/quarantine counts, and both differences.
- Quarantine breakdown by `rejection_reason_code`: 20 `DUPLICATE_READING`, 12 `NEGATIVE_KWH`, 8 `UNKNOWN_ENTITY`, and 5 `INVALID_TIMESTAMP` in the canonical batch.
- Status cards: `REVIEW_NEEDED`, active meters (10 with facts in this batch), latest fact load (UTC), and selected batch.
- A visible note records the acceptance baseline and states that only Desktop can prove a rendered `.pbix` refresh.

## 4. Canonical baseline and acceptance

For `DW-LOCAL-10K-20261203-A`, the executed PostgreSQL gate confirms:

| Check | Result |
| :--- | ---: |
| Source = facts + quarantine | 10,605 = 10,560 + 45 |
| Total energy | 66,107.8070 kWh |
| Total cost (display rounded) | 167,075.49 EGP |
| Peak demand (display rounded) | 88.1781 kW |
| Peak-tariff energy share | 48.38% |
| Peak-tariff cost share | 62.21% |
| Quality pass rate | 99.58% |
| CountDiff / KwhDiff | 0 / 0.0000 |
| Governance status | REVIEW_NEEDED — nonzero quarantine |
| Active meters / registered meters | 10 / 36 |

Run `python3 data-platform/analytics/powerbi/validate_powerbi_project.py` for the static PBIP contract and `data-platform/analytics/powerbi_acceptance_smoke.py` for the PostgreSQL gate. Neither command is a substitute for Desktop opening, refreshing, and rendering the project.

## 5. Handoff boundary

The next required evidence is produced on Windows: open the PBIP, set the three parameters and read-only credentials, refresh, verify both pages and the six relationships, save a real `.pbix`, and capture screenshots. Publish to Power BI Service only when an approved workspace/gateway exists. The web fallback remains independently labelled as an executed SQL snapshot.
