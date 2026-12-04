"use client";

import { CalendarDays, Clock3, Cpu, Gauge, KeyRound, MapPin, RotateCcw, Tags } from "lucide-react";
import { useState } from "react";
import { dwDimensions } from "@/content/data-warehouse";
import { dwDimensionCounts } from "@/content/dw-evidence";

const icons = [CalendarDays, Clock3, MapPin, Cpu, Gauge, Tags];
const positions = ["date", "time", "site", "equipment", "meter", "tariff"];

export function StarSchemaExplorer() {
  const [selectedId, setSelectedId] = useState("meter");
  const selectedIndex = dwDimensions.findIndex((dimension) => dimension.id === selectedId);
  const selected = dwDimensions[selectedIndex] ?? dwDimensions[2];

  return (
    <div className="dw-schema-explorer">
      <div className="dw-schema-explorer__toolbar"><div><span>INTERACTIVE MODEL MAP</span><p>Select a dimension to inspect its key, hierarchy, lineage, and purpose.</p></div><button className="dw-button dw-button--secondary dw-button--small" onClick={() => setSelectedId("meter")}><RotateCcw size={13} />Reset selection</button></div>
      <div className="dw-schema-explorer__body">
        <div className="dw-star-map">
          <svg viewBox="0 0 900 610" preserveAspectRatio="none" aria-hidden="true">
            <line x1="185" y1="95" x2="450" y2="305" /><line x1="185" y1="305" x2="450" y2="305" /><line x1="185" y1="515" x2="450" y2="305" />
            <line x1="715" y1="95" x2="450" y2="305" /><line x1="715" y1="305" x2="450" y2="305" /><line x1="715" y1="515" x2="450" y2="305" />
          </svg>
          <div className="dw-fact-node">
            <span>FACT TABLE</span><h3>fact_energy_<br />consumption</h3><code>fact_key · PK</code>
            <div><i />date_key · FK<i />time_key · FK<i />site_key · FK<i />equipment_key · FK<i />meter_key · FK<i />tariff_key · FK</div>
            <strong>energy_consumed_kwh</strong><strong>power_w · demand_kw</strong><strong>cost_amount_egp</strong>
            <small>source_reading_id · unique<br />batch_id · load lineage</small>
          </div>
          {dwDimensions.map((dimension, index) => {
            const Icon = icons[index];
            const count = dwDimensionCounts.find((item) => item.table.endsWith(dimension.id));
            return <button key={dimension.id} className={`dw-dimension-node dw-dimension-node--${positions[index]}${selected.id === dimension.id ? " is-active" : ""}`} onClick={() => setSelectedId(dimension.id)} aria-pressed={selected.id === dimension.id}><Icon size={17} /><span><small>DIMENSION</small><strong>{dimension.table}</strong><code>{dimension.key}</code></span>{count && <b>{count.rows} rows</b>}</button>;
          })}
        </div>
        <div className="dw-dimension-detail" aria-live="polite">
          <span className="dw-pill dw-pill--stream">CONFORMED DIMENSION</span>
          <h3>{selected.label}</h3><code>{selected.table}</code>
          <dl className="dw-definition-list">
            <div><dt><KeyRound size={12} />Primary key</dt><dd>{selected.key}</dd></div>
            <div><dt>Source lineage</dt><dd>{selected.lineage}</dd></div>
            <div><dt>Hierarchy</dt><dd>{selected.hierarchy}</dd></div>
            <div><dt>Executed example</dt><dd>{selected.example}</dd></div>
          </dl>
          <p>{selected.purpose}</p>
        </div>
      </div>
    </div>
  );
}
