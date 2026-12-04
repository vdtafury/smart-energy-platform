# Power BI Desktop Integration Guide (Windows Teammate — DW Task 7)

> **Purpose:** Connect Power BI Desktop directly to the canonical **PostgreSQL 16 `dw.*` Star Schema & Semantic Views** (`V002` + `V004`) for the visually verified Assignment 2 Task 7 (15 marks) and Lecture #0 BI component.
>
> **Status:** Preparation guide only. No `.pbix`, Power BI Service publication, Power BI connection test, or screenshot evidence exists yet. The SQL-backed web fallback at `/data-warehouse/analytics` is not a Power BI substitute. The migrations do not provision a `bi_readonly_user`; create a least-privilege read-only role in the target environment rather than reusing application credentials.

---

## 1. Direct Connection Steps

1. Open **Power BI Desktop** (Windows).
2. Click **Get Data → Database → PostgreSQL database**.
3. Enter:
   - **Server:** the actual PostgreSQL host and port (for local development this may be `localhost:5432`; use the Render/hosted hostname for a deployed database).
   - **Database:** the actual target database name. The verified local execution used `postgres`; deployment may use another administrator-selected name. Do not assume `smart_energy_platform` exists.
   - **Data Connectivity mode:** `Import` for a reproducible offline presentation snapshot, or `DirectQuery` only after network/credential validation.
   - **Credentials:** a separately provisioned read-only BI role with `SELECT` on the required `dw.*` objects. Do not commit its password or reuse the Spring application account.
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

## 5. Acceptance checks against the executed batch

The web fallback uses batch `DW-LOCAL-10K-20261203-A`. A Power BI import of the same snapshot must reproduce these totals before it can be called verified:

| Check | Expected result |
|---|---:|
| Valid fact rows | 10,560 |
| Quarantine rows | 45 |
| Source rows | 10,605 |
| Total energy | 66,107.8070 kWh |
| Total cost | 167,075.49 EGP |
| Peak demand | 88.1781 kW |
| Peak-tariff energy share | 48.38% |
| Peak-tariff cost share | 62.21% |
| Quality pass rate | 99.58% |
| CountDiff / KwhDiff | 0 / 0.0000 |

Capture the `.pbix`, report page screenshots, connection mode, refresh timestamp, and these reconciliation checks as evidence. A dashboard that merely resembles these charts without this validation remains unverified.
