"use client";

import { ArrowRight, Braces, CheckCircle2, FileSpreadsheet, RadioTower, RotateCcw, ShieldCheck } from "lucide-react";
import { useState } from "react";

const paths = {
  stream: {
    label: "Operational stream",
    input: `{
  "id": "alex-000042",
  "meter": "MTR-105",
  "ts": "2026-11-20T14:15:00Z",
  "kwh": 8.2417,
  "w": 32966.8
}`,
    output: `source_system       alex-edge
source_event_id     alex-000042
meter_code          MTR-105
reading_time_utc    2026-11-20T14:15:00Z
energy_consumed     8.2417 kWh
power_w             32966.8 W`,
    stages: ["Compact edge JSON", "Authenticated HTTP", "Source normalization", "op.telemetry_readings"],
    footer: "Operational path verified separately: real HTTP → PostgreSQL → rules → post-commit SSE. This does not claim continuous DW loading.",
  },
  batch: {
    label: "Historian batch",
    input: `source_reading_id,site_id,equipment_id,meter_id,
reading_timestamp_utc,power_w,energy_kwh
1,1,1,101,2026-11-20T00:00:00Z,
17786.8366,4.4467`,
    output: `source_system        historian-csv
source_reading_id    1
source_meter_id      101
reading_time_utc     2026-11-20T00:00:00Z
energy_consumed      4.4467 kWh
power_w              17786.8366 W`,
    stages: ["Deterministic CSV", "Bounded batch extract", "Quality + key lookup", "dw.stg / fact / quarantine"],
    footer: "Executed DW path: 10,605 source rows → 10,560 accepted facts + 45 quarantine rows in one atomic load transaction.",
  },
} as const;

export function IngestionPathLab() {
  const [path, setPath] = useState<keyof typeof paths>("stream");
  const current = paths[path];
  return (
    <div className="dw-ingestion-lab">
      <div className="dw-ingestion-lab__top">
        <div className="dw-segmented" aria-label="Ingestion path">
          <button className={path === "stream" ? "is-active" : ""} onClick={() => setPath("stream")}><RadioTower size={13} />Stream path</button>
          <button className={path === "batch" ? "is-active" : ""} onClick={() => setPath("batch")}><FileSpreadsheet size={13} />Batch path</button>
        </div>
        <button className="dw-button dw-button--secondary dw-button--small" onClick={() => setPath("stream")}><RotateCcw size={13} />Reset</button>
      </div>
      <div className="dw-ingestion-lab__stages">
        {current.stages.map((stage, index) => <div key={stage}><span>{index + 1}</span><strong>{stage}</strong>{index < current.stages.length - 1 && <ArrowRight size={14} />}</div>)}
      </div>
      <div className="dw-ingestion-lab__records">
        <div key={`input-${path}`} className="dw-record-transition"><span><Braces size={14} />SOURCE-SHAPED INPUT</span><pre>{current.input}</pre></div>
        <ArrowRight size={21} aria-hidden="true" />
        <div key={`output-${path}`} className="dw-record-transition dw-record-transition--output"><span><ShieldCheck size={14} />NORMALIZED CONTRACT</span><pre>{current.output}</pre></div>
      </div>
      <div className="dw-ingestion-lab__footer"><CheckCircle2 size={16} /><span>{current.footer}</span></div>
    </div>
  );
}
