# Power BI Desktop Integration Guide (Windows Teammate — DW Task 7)

> **Purpose:** Connect Power BI Desktop directly to our canonical **PostgreSQL 16 `dw.*` Star Schema & Semantic Views** (`V002` + `V004`) to fulfill Prof. Dr. Farouk Ibrahim's Power BI rubric (15 marks in Assignment 2; 10% in Lecture #0).

---

## 1. Direct Connection Steps

1. Open **Power BI Desktop** (Windows).
2. Click **Get Data → Database → PostgreSQL database**.
3. Enter:
   - **Server:** `localhost:5432` (or host IP where Docker Compose PostgreSQL runs)
   - **Database:** `smart_energy_platform`
   - **Data Connectivity mode:** `Import` (or `DirectQuery`)
   - **Credentials:** `bi_readonly_user` (least-privilege read-only role on `dw.*`).
4. Select **either** the Star Schema tables (`dw.fact_energy_consumption` + 6 `dw.dim_*` tables for full Model View screenshot!) **and/or** our pre-built semantic views (`dw.vw_energy_kpi_summary`, `dw.vw_consumption_by_site`, `dw.vw_consumption_by_equipment`, `dw.vw_hourly_load_profile`, `dw.vw_site_period_pivot`, `dw.vw_etl_governance_status`).

---

## 2. Recommended Star Relationships (Power BI Model View)

Verify 1-to-Many (`1:*`) single-direction filters from all 6 dimensions into `dw.fact_energy_consumption`:
- `dw.dim_date[date_key]` → `fact_energy_consumption[date_key]`
- `dw.dim_time[time_key]` → `fact_energy_consumption[time_key]`
- `dw.dim_site[site_key]` → `fact_energy_consumption[site_key]`
- `dw.dim_equipment[equipment_key]` → `fact_energy_consumption[equipment_key]`
- `dw.dim_meter[meter_key]` → `fact_energy_consumption[meter_key]`
- `dw.dim_tariff[tariff_key]` → `fact_energy_consumption[tariff_key]`

---

## 3. Core DAX Measures

```dax
Total Energy (kWh) = SUM(fact_energy_consumption[energy_consumed_kwh])
Total Cost (EGP)   = SUM(fact_energy_consumption[cost_amount_egp])
Peak Demand (kW)   = MAX(fact_energy_consumption[power_w]) / 1000
Peak Tariff Cost % = DIVIDE(
    CALCULATE([Total Cost (EGP)], dim_tariff[tariff_type] = "PEAK"),
    [Total Cost (EGP)], 0
)
```

---

## 4. Visual Layout (Matches `analysis/visual-presentation/DASHBOARD_WIREFRAME.md`)

- **Top Slicers:** `dim_site[site_name]`, `dim_equipment[equipment_type]`, `dim_time[day_period]`, `dim_tariff[tariff_type]`.
- **4 KPI Cards:** `Total Energy (kWh)`, `Total Cost (EGP)`, `Peak Demand (kW)`, `Peak Tariff Cost %`.
- **4 Visuals:**
  1. Horizontal Bar Chart: `Total Energy (kWh)` & `Total Cost (EGP)` by `dim_site[site_name]`.
  2. Line Chart: `Total Energy (kWh)` by `dim_time[hour_num]` (legend: `dim_tariff[tariff_type]`).
  3. Table / Ranked Bar: Top Equipment (`dim_equipment[equipment_name]`, `Total Energy`, `Total Cost`).
  4. Matrix (OLAP Pivot): Rows = `dim_site[site_name]`, Columns = `dim_time[day_period]`, Values = `Total Energy (kWh)`.
- **Export / Backup:** Save `.pbix` in `data-platform/analytics/` and publish to Power BI Service (or export verified screenshots) for presentation alongside the dedicated storytelling frontend.
