"use client";

import { Activity, Banknote, BarChart3, CircleAlert, Download, Gauge, Lightbulb, RotateCcw, Zap } from "lucide-react";
import { useState } from "react";
import { dwEquipment, dwHourlyProfile, dwKpi, dwQuarantine, dwSites, formatDwNumber } from "@/content/dw-evidence";

type ChartMetric = "energy" | "cost";

export function AnalyticsDashboard() {
  const [metric, setMetric] = useState<ChartMetric>("energy");
  const [activeHour, setActiveHour] = useState(15);
  const [siteId, setSiteId] = useState("SITE-CAI-01");
  const [exported, setExported] = useState(false);
  const selectedSite = dwSites.find((site) => site.code === siteId) ?? dwSites[0];
  const hour = dwHourlyProfile[activeHour];
  const maxValue = Math.max(...dwHourlyProfile.map((row) => metric === "energy" ? row.energyKwh : row.costEgp));
  const maxEquipment = Math.max(...dwEquipment.map((row) => row.energyKwh));
  const sitePeriods = [
    { label: "Night", value: selectedSite.night, color: "#527e9c" },
    { label: "Morning", value: selectedSite.morning, color: "#68b7cf" },
    { label: "Afternoon", value: selectedSite.afternoon, color: "#a2dff2" },
    { label: "Evening", value: selectedSite.evening, color: "#7898c9" },
  ];

  function reset() {
    setMetric("energy");
    setActiveHour(15);
    setSiteId("SITE-CAI-01");
    setExported(false);
  }

  function exportEquipment() {
    const rows = ["site,equipment_code,equipment_name,equipment_type,energy_kwh,peak_demand_kw,cost_egp", ...dwEquipment.map((row) => [row.site, row.code, `"${row.name}"`, row.type, row.energyKwh, row.peakDemandKw, row.costEgp].join(","))];
    const url = URL.createObjectURL(new Blob([`\uFEFF${rows.join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "smart-energy-dw-equipment-verified-snapshot.csv";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setExported(true);
  }

  return (
    <div className="dw-analytics">
      <div className="dw-analytics__toolbar"><div><BarChart3 size={16} /><span>MANAGEMENT ANALYTICS</span><i />EXECUTED SQL SNAPSHOT</div><button className="dw-button dw-button--secondary dw-button--small" onClick={reset}><RotateCcw size={13} />Reset view</button></div>
      <div className="dw-metric-grid">
        <div className="dw-metric"><span>TOTAL ENERGY<Zap size={16} /></span><strong>{formatDwNumber(dwKpi.totalEnergyKwh, 0)}</strong><small>kWh · 10,560 valid intervals</small></div>
        <div className="dw-metric"><span>TOTAL COST<Banknote size={16} /></span><strong>{formatDwNumber(dwKpi.totalCostEgp, 0)}</strong><small>EGP · effective time-of-use rates</small></div>
        <div className="dw-metric"><span>PEAK DEMAND<Gauge size={16} /></span><strong>{formatDwNumber(dwKpi.peakDemandKw)}</strong><small>kW · Central Chiller Unit A · 14:00 bucket</small></div>
        <div className="dw-metric"><span>PEAK COST SHARE<Activity size={16} /></span><strong>{dwKpi.peakCostSharePct}%</strong><small>vs. {dwKpi.peakEnergySharePct}% of energy</small></div>
      </div>

      <div className="dw-analytics__main">
        <section className="dw-load-chart" aria-labelledby="load-chart-title">
          <div className="dw-analytics__panel-heading"><div><span>dw.vw_hourly_load_profile</span><h3 id="load-chart-title">24-hour load & cost shape</h3></div><div className="dw-segmented"><button className={metric === "energy" ? "is-active" : ""} onClick={() => setMetric("energy")}>kWh</button><button className={metric === "cost" ? "is-active" : ""} onClick={() => setMetric("cost")}>EGP</button></div></div>
          <div className="dw-load-chart__plot" role="group" aria-label={`Hourly ${metric} across all sites. Select a bar for details.`}>
            {dwHourlyProfile.map((row, index) => {
              const value = metric === "energy" ? row.energyKwh : row.costEgp;
              return <button key={row.hour} className={`${row.tariff === "PEAK" ? "is-peak" : ""}${activeHour === index ? " is-active" : ""}`} style={{ "--bar-height": `${Math.max(4, (value / maxValue) * 100)}%` } as React.CSSProperties} onClick={() => setActiveHour(index)} aria-label={`${row.hour}:00, ${formatDwNumber(value)} ${metric === "energy" ? "kWh" : "EGP"}, ${row.tariff}`}><i /><span>{row.hour % 3 === 0 ? String(row.hour).padStart(2, "0") : ""}</span></button>;
            })}
          </div>
          <div className="dw-load-chart__legend"><span><i />OFF-PEAK · 1.85 EGP/kWh</span><span><i />PEAK · 3.25 EGP/kWh</span><small>All sites · 11-day hourly totals</small></div>
          <div className="dw-load-chart__detail" aria-live="polite"><div><span>SELECTED HOUR</span><strong>{String(hour.hour).padStart(2, "0")}:00</strong></div><div><span>DAY PERIOD</span><strong>{hour.dayPeriod}</strong></div><div><span>ENERGY</span><strong>{formatDwNumber(hour.energyKwh)} kWh</strong></div><div><span>AVG DEMAND</span><strong>{formatDwNumber(hour.averageDemandKw)} kW</strong></div><div><span>COST</span><strong>{formatDwNumber(hour.costEgp)} EGP</strong></div></div>
        </section>

        <section className="dw-site-insight">
          <div className="dw-analytics__panel-heading"><div><span>dw.vw_site_period_pivot</span><h3>Site period mix</h3></div></div>
          <select className="dw-select" value={siteId} onChange={(event) => setSiteId(event.target.value)} aria-label="Select site for period mix">{dwSites.map((site) => <option key={site.code} value={site.code}>{site.name}</option>)}</select>
          <div className="dw-site-insight__total"><span>TOTAL SITE ENERGY</span><strong>{formatDwNumber(selectedSite.totalKwh)} <small>kWh</small></strong><p>{formatDwNumber(selectedSite.totalCostEgp)} EGP · {formatDwNumber(selectedSite.totalKwh / dwKpi.totalEnergyKwh * 100, 1)}% of portfolio</p></div>
          <div className="dw-site-insight__stack" aria-label="Day-period energy distribution">{sitePeriods.map((period) => <i key={period.label} style={{ width: `${period.value / selectedSite.totalKwh * 100}%`, background: period.color }} title={`${period.label}: ${formatDwNumber(period.value)} kWh`} />)}</div>
          <div className="dw-site-insight__periods">{sitePeriods.map((period) => <div key={period.label}><span><i style={{ background: period.color }} />{period.label}</span><strong>{formatDwNumber(period.value, 0)}</strong><small>{formatDwNumber(period.value / selectedSite.totalKwh * 100, 1)}%</small></div>)}</div>
          <p className="dw-site-insight__finding"><Lightbulb size={15} />Afternoon is this site’s largest day period at {formatDwNumber(selectedSite.afternoon / selectedSite.totalKwh * 100, 1)}% of energy.</p>
        </section>
      </div>

      <section className="dw-equipment-ranking">
        <div className="dw-analytics__panel-heading"><div><span>dw.vw_consumption_by_equipment</span><h3>Equipment energy hotspots</h3></div><button className="dw-button dw-button--secondary dw-button--small" onClick={exportEquipment}><Download size={13} />Export equipment CSV</button></div>
        <div className="dw-equipment-ranking__rows">{dwEquipment.map((row, index) => <div key={row.code}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{row.name}</strong><small>{row.site} · {row.type} · rated {row.ratedKw} kW</small></div><div className="dw-equipment-ranking__bar"><i style={{ width: `${row.energyKwh / maxEquipment * 100}%` }} /></div><b>{formatDwNumber(row.energyKwh)} kWh</b><small>{formatDwNumber(row.costEgp)} EGP</small></div>)}</div>
        {exported && <span className="dw-pill dw-pill--success">EQUIPMENT CSV GENERATED LOCALLY</span>}
      </section>

      <div className="dw-decision-grid">
        <div><span>01 · COST</span><h3>Peak hours carry disproportionate cost.</h3><p><strong>{dwKpi.peakEnergySharePct}%</strong> of energy produces <strong>{dwKpi.peakCostSharePct}%</strong> of cost. Evaluate shiftable machinery/charging outside 12:00–21:59 UTC; do not assume refrigeration or IT loads can be shifted.</p></div>
        <div><span>02 · HOTSPOT</span><h3>Cold storage is the largest energy consumer.</h3><p>It accounts for <strong>25.75%</strong> of portfolio energy. Investigate refrigeration efficiency and operating schedules before treating every asset as an equal flexibility candidate.</p></div>
        <div><span>03 · QUALITY</span><h3>Balance the books, then resolve the rejects.</h3><p><CircleAlert size={14} />{dwQuarantine.reduce((sum, row) => sum + row.count, 0)} rows remain in quarantine. Prioritize the 20 duplicate retries, then negative/entity/time repairs; zero CountDiff is not permission to ignore them.</p></div>
      </div>
    </div>
  );
}
