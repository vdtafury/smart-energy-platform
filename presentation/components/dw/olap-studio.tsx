"use client";

import { Download, Filter, Layers3, RotateCcw, Table2 } from "lucide-react";
import { useMemo, useState } from "react";
import { dwDiceRows, dwHourlyProfile, dwPeakSlice, dwRollupRows, dwSites, formatDwNumber } from "@/content/dw-evidence";
import { olapSql } from "@/content/data-warehouse";
import { OlapCube, type OlapOperation } from "./olap-cube";

const operations = [
  { id: "rollup", label: "Roll-up", description: "Equipment → Site → Region → Grand total", sql: olapSql.rollup },
  { id: "drilldown", label: "Drill-down", description: "Month → Day → Day period → Hour", sql: olapSql.drilldown },
  { id: "slice", label: "Slice", description: "Fix tariff = PEAK; compare site and equipment", sql: olapSql.slice },
  { id: "dice", label: "Dice", description: "Cairo/Alexandria × HVAC/Machinery × Afternoon/Evening", sql: olapSql.dice },
  { id: "pivot", label: "Pivot", description: "Site rows × day-period energy columns", sql: olapSql.pivot },
] as const;

type Operation = OlapOperation;
type View = { columns: string[]; rows: (string | number)[][]; numeric: boolean[]; fileLabel: string };

function csvCell(value: string | number) {
  const text = String(value);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function OlapStudio() {
  const [operation, setOperation] = useState<Operation>("rollup");
  const [site, setSite] = useState("ALL");
  const [level, setLevel] = useState("ALL");
  const [exported, setExported] = useState(false);
  const selected = operations.find((item) => item.id === operation) ?? operations[0];

  const view = useMemo<View>(() => {
    if (operation === "rollup") {
      const rows = dwRollupRows.filter((row) => {
        const siteMatch = site === "ALL" || row.site.includes(site);
        const isGrand = row.region === "ALL REGIONS";
        const isLeaf = !Object.values(row).includes("ALL TYPES") && !isGrand;
        const levelMatch = level === "ALL" || (level === "LEAF" && isLeaf) || (level === "SUBTOTAL" && !isLeaf && !isGrand) || (level === "GRAND" && isGrand);
        return siteMatch && levelMatch;
      }).map((row) => [row.region, row.site, row.equipmentType, row.energyKwh, row.costEgp, row.intervals]);
      return { columns: ["Region", "Site", "Equipment type", "Energy kWh", "Cost EGP", "Intervals"], rows, numeric: [false, false, false, true, true, true], fileLabel: "rollup" };
    }
    if (operation === "drilldown") {
      const rows = dwHourlyProfile.map((row) => ["Nov 2026", "20–30 Nov · 11 days", row.dayPeriod, `${String(row.hour).padStart(2, "0")}:00`, row.energyKwh, row.peakDemandKw, row.costEgp]);
      return { columns: ["Month", "Day range", "Day period", "Hour", "Energy kWh", "Peak kW", "Cost EGP"], rows, numeric: [false, false, false, false, true, true, true], fileLabel: "drilldown-hour" };
    }
    if (operation === "slice") {
      const rows = dwPeakSlice.filter((row) => site === "ALL" || row.site.includes(site)).map((row) => ["PEAK", row.site, row.equipment, row.energyKwh, row.costEgp]);
      return { columns: ["Tariff", "Site", "Equipment", "Peak kWh", "Peak cost EGP"], rows, numeric: [false, false, false, true, true], fileLabel: "slice-peak" };
    }
    if (operation === "dice") {
      const rows = dwDiceRows.filter((row) => site === "ALL" || row.city === site).map((row) => [row.city, row.type, row.period, row.energyKwh, row.costEgp]);
      return { columns: ["City", "Equipment type", "Day period", "Sub-cube kWh", "Sub-cube cost EGP"], rows, numeric: [false, false, false, true, true], fileLabel: "dice-subcube" };
    }
    const rows = dwSites.filter((row) => site === "ALL" || row.shortName === site).map((row) => [row.name, row.night, row.morning, row.afternoon, row.evening, row.totalKwh, row.totalCostEgp]);
    return { columns: ["Site", "Night kWh", "Morning kWh", "Afternoon kWh", "Evening kWh", "Total kWh", "Cost EGP"], rows, numeric: [false, true, true, true, true, true, true], fileLabel: "pivot-site-period" };
  }, [operation, site, level]);

  function changeOperation(value: Operation) {
    setOperation(value);
    setSite("ALL");
    setLevel("ALL");
    setExported(false);
  }

  function reset() {
    changeOperation("rollup");
  }

  function exportCsv() {
    const csv = [view.columns.map(csvCell).join(","), ...view.rows.map((row) => row.map(csvCell).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `smart-energy-dw-${view.fileLabel}-verified-snapshot.csv`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setExported(true);
  }

  const showSiteFilter = operation !== "drilldown";
  const siteOptions = operation === "dice" ? ["Cairo", "Alexandria"] : ["Cairo", "Alexandria", "Giza"];

  return (
    <div className="dw-olap-studio">
      <div className="dw-olap-studio__operations" role="tablist" aria-label="OLAP operation">
        {operations.map((item, index) => <button key={item.id} role="tab" data-flow-activate="true" aria-selected={operation === item.id} className={operation === item.id ? "is-active" : ""} onClick={() => changeOperation(item.id)}><span>0{index + 1}</span><strong>{item.label}</strong><small>{item.description}</small></button>)}
      </div>
      <div className="dw-olap-studio__workspace" role="tabpanel">
        <div className="dw-olap-studio__header"><div><span><Layers3 size={14} />EXECUTED RESULT EXPLORER</span><h3>{selected.label}</h3><p>{selected.description}</p></div><span className="dw-pill dw-pill--success">STATIC SQL SNAPSHOT</span></div>
        <OlapCube operation={operation} onOperationChange={changeOperation} compact />
        <div className="dw-olap-studio__controls">
          {showSiteFilter && <label><Filter size={13} /><span>Site / city</span><select className="dw-select" value={site} onChange={(event) => { setSite(event.target.value); setExported(false); }}><option value="ALL">All sites</option>{siteOptions.map((option) => <option key={option}>{option}</option>)}</select></label>}
          {operation === "rollup" && <label><span>ROLLUP level</span><select className="dw-select" value={level} onChange={(event) => { setLevel(event.target.value); setExported(false); }}><option value="ALL">All levels</option><option value="LEAF">Equipment leaves</option><option value="SUBTOTAL">Subtotals</option><option value="GRAND">Grand total</option></select></label>}
          <div className="dw-olap-studio__actions"><button className="dw-button dw-button--secondary dw-button--small" onClick={reset}><RotateCcw size={13} />Reset</button><button className="dw-button dw-button--small" onClick={exportCsv} disabled={view.rows.length === 0}><Download size={13} />Export visible CSV</button></div>
        </div>
        <div className="dw-olap-studio__sql dw-query-transition" key={`sql-${operation}`}><pre>{selected.sql}</pre></div>
        <div className="dw-olap-studio__result-meta"><span><Table2 size={13} />{view.rows.length} visible rows · numeric values unrounded in export</span>{exported && <span className="dw-pill dw-pill--success">CSV GENERATED LOCALLY</span>}</div>
        <div className="dw-table-wrap dw-olap-studio__table dw-result-transition" key={`${operation}-${site}-${level}`}><table className="dw-table"><caption className="sr-only">Executed PostgreSQL {selected.label} result set</caption><thead><tr>{view.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>
          {view.rows.map((row, rowIndex) => <tr key={rowIndex} className={row.slice(0, 3).some((cell) => String(cell).startsWith("ALL")) ? "dw-total-row" : ""}>{row.map((cell, columnIndex) => <td key={columnIndex} className={view.numeric[columnIndex] ? "dw-number" : ""}>{view.numeric[columnIndex] ? formatDwNumber(Number(cell), view.columns[columnIndex] === "Intervals" ? 0 : 2) : cell}</td>)}</tr>)}
          {view.rows.length === 0 && <tr><td colSpan={view.columns.length}>No rows match this filter. Reset to restore the full executed result.</td></tr>}
        </tbody></table></div>
      </div>
    </div>
  );
}
