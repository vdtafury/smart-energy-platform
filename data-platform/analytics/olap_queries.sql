-- ============================================================================
-- OLAP Analytical Query Pack (PostgreSQL 16)
-- Directly satisfies Prof. Dr. Farouk Ibrahim's DW Assignment 2 (Tasks 5 & 6 — 25 marks)
-- Demonstrates: ROLLUP, DRILL-DOWN, SLICE, DICE, PIVOT, GROUPING SETS, and Cost Analysis
-- ============================================================================

-- Q1 [KPI / Grand Total]: Total consumption, peak demand, and total cost (EGP)
SELECT * FROM dw.vw_energy_kpi_summary;

-- Q2 [OLAP ROLL-UP]: Summarize consumption & cost from Equipment -> Site -> Region -> Grand Total
SELECT
    COALESCE(s.region, 'ALL REGIONS')            AS region,
    COALESCE(s.site_name, 'ALL SITES')           AS site_name,
    COALESCE(e.equipment_type, 'ALL TYPES')      AS equipment_type,
    ROUND(SUM(f.energy_consumed_kwh), 2)         AS total_kwh,
    ROUND(SUM(f.cost_amount_egp), 2)             AS total_cost_egp,
    COUNT(*)                                     AS intervals
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_site s      ON f.site_key = s.site_key
INNER JOIN dw.dim_equipment e ON f.equipment_key = e.equipment_key
GROUP BY ROLLUP (s.region, s.site_name, e.equipment_type)
ORDER BY s.region NULLS LAST, s.site_name NULLS LAST, e.equipment_type NULLS LAST;

-- Q3 [OLAP DRILL-DOWN]: Month -> Day -> DayPeriod -> Hour for peak-load discovery
SELECT
    d.year_num,
    d.month_name,
    d.full_date,
    tm.day_period,
    tm.hour_num,
    ROUND(SUM(f.energy_consumed_kwh), 2)         AS total_kwh,
    ROUND(MAX(f.power_w) / 1000.0, 2)            AS peak_kw,
    ROUND(SUM(f.cost_amount_egp), 2)             AS total_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_date d  ON f.date_key = d.date_key
INNER JOIN dw.dim_time tm ON f.time_key = tm.time_key
GROUP BY d.year_num, d.month_name, d.full_date, tm.day_period, tm.hour_num
ORDER BY d.full_date, tm.hour_num;

-- Q4 [OLAP SLICE]: Fix single dimension (Tariff = PEAK) to quantify peak-hour financial burden
SELECT
    s.site_name,
    e.equipment_name,
    ROUND(SUM(f.energy_consumed_kwh), 2)         AS peak_kwh,
    ROUND(SUM(f.cost_amount_egp), 2)             AS peak_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_site s      ON f.site_key = s.site_key
INNER JOIN dw.dim_equipment e ON f.equipment_key = e.equipment_key
INNER JOIN dw.dim_tariff tf   ON f.tariff_key = tf.tariff_key
WHERE tf.tariff_type = 'PEAK'
GROUP BY s.site_name, e.equipment_name
ORDER BY peak_cost_egp DESC;

-- Q5 [OLAP DICE]: Multi-dimensional sub-cube ({Cairo, Alexandria} x {HVAC, Machinery} x {Afternoon, Evening})
SELECT
    s.city,
    e.equipment_type,
    tm.day_period,
    ROUND(SUM(f.energy_consumed_kwh), 2)         AS subcube_kwh,
    ROUND(SUM(f.cost_amount_egp), 2)             AS subcube_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_site s      ON f.site_key = s.site_key
INNER JOIN dw.dim_equipment e ON f.equipment_key = e.equipment_key
INNER JOIN dw.dim_time tm     ON f.time_key = tm.time_key
WHERE s.city IN ('Cairo', 'Alexandria')
  AND e.equipment_type IN ('HVAC', 'Machinery')
  AND tm.day_period IN ('Afternoon', 'Evening')
GROUP BY s.city, e.equipment_type, tm.day_period
ORDER BY subcube_cost_egp DESC;

-- Q6 [OLAP GROUPING SETS]: Multi-perspective summary in a single table scan
SELECT
    COALESCE(s.site_name, 'ALL')                 AS site_name,
    COALESCE(tf.tariff_type, 'ALL')              AS tariff_type,
    COALESCE(tm.day_period, 'ALL')               AS day_period,
    ROUND(SUM(f.energy_consumed_kwh), 2)         AS total_kwh,
    ROUND(SUM(f.cost_amount_egp), 2)             AS total_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_site s    ON f.site_key = s.site_key
INNER JOIN dw.dim_tariff tf ON f.tariff_key = tf.tariff_key
INNER JOIN dw.dim_time tm   ON f.time_key = tm.time_key
GROUP BY GROUPING SETS (
    (s.site_name, tf.tariff_type),
    (s.site_name, tm.day_period),
    (tf.tariff_type),
    ()
)
ORDER BY site_name, tariff_type, day_period;

-- Q7 [OLAP PIVOT + Data Governance Audit]: Site x DayPeriod Matrix + Quarantine Breakdown
SELECT * FROM dw.vw_site_period_pivot ORDER BY total_cost_egp DESC;

SELECT
    rejection_reason_code,
    COUNT(*) AS quarantined_rows
FROM dw.quarantine
GROUP BY rejection_reason_code
ORDER BY quarantined_rows DESC;
