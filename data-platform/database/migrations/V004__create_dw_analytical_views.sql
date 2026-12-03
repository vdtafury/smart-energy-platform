-- ============================================================================
-- V004__create_dw_analytical_views.sql
-- Domain: Presentation Semantic Views for Power BI & OLAP Reporting (dw.vw_*)
-- Covers: DW-09 (OLAP Operations), DW-12 (BI Dashboard), Contract C
-- ============================================================================

-- 1. Executive KPI Summary
CREATE OR REPLACE VIEW dw.vw_energy_kpi_summary AS
SELECT
    COUNT(*)                                       AS total_valid_readings,
    COUNT(DISTINCT f.meter_key)                    AS active_meters,
    COUNT(DISTINCT f.site_key)                     AS active_sites,
    ROUND(SUM(f.energy_consumed_kwh), 4)           AS total_energy_kwh,
    ROUND(MAX(f.power_w) / 1000.0, 4)              AS peak_demand_kw,
    ROUND(AVG(f.energy_consumed_kwh), 4)           AS avg_kwh_per_interval,
    ROUND(SUM(f.cost_amount_egp), 2)               AS total_cost_egp,
    ROUND(SUM(CASE WHEN t.tariff_type = 'PEAK' THEN f.cost_amount_egp ELSE 0 END), 2) AS peak_tariff_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_tariff t ON f.tariff_key = t.tariff_key;

-- 2. Consumption & Cost by Site (Roll-up / Slice by Site & Date)
CREATE OR REPLACE VIEW dw.vw_consumption_by_site AS
SELECT
    d.full_date,
    d.year_num,
    d.quarter_num,
    d.month_num,
    d.month_name,
    s.site_code,
    s.site_name,
    s.city,
    s.region,
    COUNT(*)                                       AS reading_count,
    ROUND(SUM(f.energy_consumed_kwh), 4)           AS total_energy_kwh,
    ROUND(MAX(f.power_w) / 1000.0, 4)              AS peak_demand_kw,
    ROUND(SUM(f.cost_amount_egp), 2)               AS total_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_date d ON f.date_key = d.date_key
INNER JOIN dw.dim_site s ON f.site_key = s.site_key
GROUP BY d.full_date, d.year_num, d.quarter_num, d.month_num, d.month_name,
         s.site_code, s.site_name, s.city, s.region;

-- 3. Top Equipment Consumers (Dice: Site x Equipment Type)
CREATE OR REPLACE VIEW dw.vw_consumption_by_equipment AS
SELECT
    s.site_code,
    s.site_name,
    e.equipment_code,
    e.equipment_name,
    e.equipment_type,
    e.rated_power_kw,
    COUNT(*)                                       AS reading_count,
    ROUND(SUM(f.energy_consumed_kwh), 4)           AS total_energy_kwh,
    ROUND(MAX(f.power_w) / 1000.0, 4)              AS peak_demand_kw,
    ROUND(SUM(f.cost_amount_egp), 2)               AS total_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_site s      ON f.site_key = s.site_key
INNER JOIN dw.dim_equipment e ON f.equipment_key = e.equipment_key
GROUP BY s.site_code, s.site_name, e.equipment_code, e.equipment_name, e.equipment_type, e.rated_power_kw;

-- 4. Hourly Load & Tariff Profile (Drill-down: Day -> DayPeriod -> Hour)
CREATE OR REPLACE VIEW dw.vw_hourly_load_profile AS
SELECT
    tm.hour_num,
    tm.day_period,
    tm.is_peak_hour,
    tf.tariff_type,
    tf.rate_per_kwh,
    COUNT(*)                                       AS reading_count,
    ROUND(SUM(f.energy_consumed_kwh), 4)           AS total_energy_kwh,
    ROUND(AVG(f.power_w) / 1000.0, 4)              AS avg_demand_kw,
    ROUND(MAX(f.power_w) / 1000.0, 4)              AS peak_demand_kw,
    ROUND(SUM(f.cost_amount_egp), 2)               AS total_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_time tm   ON f.time_key = tm.time_key
INNER JOIN dw.dim_tariff tf ON f.tariff_key = tf.tariff_key
GROUP BY tm.hour_num, tm.day_period, tm.is_peak_hour, tf.tariff_type, tf.rate_per_kwh
ORDER BY tm.hour_num;

-- 5. Site x DayPeriod Matrix (Pivot View)
CREATE OR REPLACE VIEW dw.vw_site_period_pivot AS
SELECT
    s.site_code,
    s.site_name,
    ROUND(SUM(f.energy_consumed_kwh) FILTER (WHERE tm.day_period = 'Night'), 4)     AS night_kwh,
    ROUND(SUM(f.energy_consumed_kwh) FILTER (WHERE tm.day_period = 'Morning'), 4)   AS morning_kwh,
    ROUND(SUM(f.energy_consumed_kwh) FILTER (WHERE tm.day_period = 'Afternoon'), 4) AS afternoon_kwh,
    ROUND(SUM(f.energy_consumed_kwh) FILTER (WHERE tm.day_period = 'Evening'), 4)   AS evening_kwh,
    ROUND(SUM(f.energy_consumed_kwh), 4)                                            AS total_kwh,
    ROUND(SUM(f.cost_amount_egp), 2)                                                AS total_cost_egp
FROM dw.fact_energy_consumption f
INNER JOIN dw.dim_site s  ON f.site_key = s.site_key
INNER JOIN dw.dim_time tm ON f.time_key = tm.time_key
GROUP BY s.site_code, s.site_name;

-- 6. Data Governance & ETL Reconciliation Status View
CREATE OR REPLACE VIEW dw.vw_etl_governance_status AS
SELECT
    r.batch_id,
    r.window_start_utc,
    r.window_end_utc,
    r.source_record_count,
    r.target_fact_count,
    r.quarantine_count,
    r.source_valid_kwh,
    r.target_total_kwh,
    r.count_diff,
    r.kwh_diff,
    r.status,
    r.checked_at_utc,
    ROUND(
        CASE WHEN r.source_record_count > 0
             THEN (r.target_fact_count::NUMERIC / r.source_record_count::NUMERIC) * 100.0
             ELSE 100.0 END, 2
    ) AS quality_pass_rate_pct
FROM dw.reconciliation_runs r
ORDER BY r.checked_at_utc DESC;
