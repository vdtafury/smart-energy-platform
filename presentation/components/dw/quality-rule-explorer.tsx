"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, Filter, RotateCcw, ShieldX } from "lucide-react";
import { useState } from "react";
import { dwQuarantine } from "@/content/dw-evidence";

const ruleDetails = {
  DUPLICATE_READING: {
    title: "Meter-interval natural-key uniqueness",
    predicate: "(meter_id, reading_timestamp_utc) already seen in this extraction",
    example: "meter_id=101 · timestamp=2026-11-20T00:00:00Z · second occurrence",
    decision: "First occurrence remains eligible; the later duplicate is quarantined.",
    repair: "Confirm retry semantics before replay. Do not sum duplicate intervals.",
  },
  NEGATIVE_KWH: {
    title: "Non-negative interval energy",
    predicate: "energy_kwh < 0",
    example: "source_reading_id=10001 · energy_kwh=-4.2000",
    decision: "Reject before staging/fact insertion. Never clamp the value silently to zero.",
    repair: "Correct the meter/source value and replay it under governed batch lineage.",
  },
  UNKNOWN_ENTITY: {
    title: "Conformed master-data identity",
    predicate: "meter_id or required site/equipment relationship cannot be resolved",
    example: "meter_id=999 · no matching operational smart meter",
    decision: "Reject rather than invent a dimension member or attach to the wrong asset.",
    repair: "Register/resolve master data, then replay with the same source lineage.",
  },
  INVALID_TIMESTAMP: {
    title: "Explicit UTC timestamp validity",
    predicate: "missing or unparseable reading_timestamp_utc",
    example: "reading_timestamp_utc=not-a-timestamp",
    decision: "Reject before date_key/time_key derivation; never substitute the current time.",
    repair: "Repair source time semantics and replay. Preserve the original raw payload.",
  },
} as const;

export function QualityRuleExplorer() {
  const [selectedCode, setSelectedCode] = useState<keyof typeof ruleDetails>("DUPLICATE_READING");
  const selected = dwQuarantine.find((item) => item.code === selectedCode) ?? dwQuarantine[0];
  const detail = ruleDetails[selectedCode];
  const maxCount = Math.max(...dwQuarantine.map((item) => item.count));

  return (
    <div className="dw-quality-lab">
      <div className="dw-quality-lab__rules" role="tablist" aria-label="Quarantine rejection reasons">
        <div className="dw-quality-lab__rules-title"><Filter size={14} /><span>SELECT AN EXECUTED RULE</span><button onClick={() => setSelectedCode("DUPLICATE_READING")} aria-label="Reset selected quality rule"><RotateCcw size={14} /></button></div>
        {dwQuarantine.map((item) => (
          <button key={item.code} role="tab" aria-selected={item.code === selectedCode} className={item.code === selectedCode ? "is-active" : ""} onClick={() => setSelectedCode(item.code)}>
            <span><ShieldX size={16} /><strong>{item.code}</strong></span>
            <div><i style={{ width: `${(item.count / maxCount) * 100}%` }} /></div>
            <b>{item.count}</b>
          </button>
        ))}
        <div className="dw-quality-lab__sum"><span>ALL REJECTED ROWS</span><strong>45</strong><small>Exact replay retained 45—not 90.</small></div>
      </div>
      <div className="dw-quality-lab__detail dw-detail-transition" key={selectedCode} role="tabpanel">
        <span className="dw-pill dw-pill--danger"><AlertTriangle size={12} />{selected.count} QUARANTINED</span>
        <h3>{detail.title}</h3>
        <dl className="dw-definition-list">
          <div><dt>Rule predicate</dt><dd><code>{detail.predicate}</code></dd></div>
          <div><dt>Illustrative source case</dt><dd>{detail.example}</dd></div>
          <div><dt>Load decision</dt><dd>{detail.decision}</dd></div>
          <div><dt>Governed repair</dt><dd>{detail.repair}</dd></div>
        </dl>
        <div className="dw-quality-lab__flow"><span>RAW ROW</span><ArrowRight size={15} /><span>RULE FAILS</span><ArrowRight size={15} /><strong>dw.quarantine</strong><CheckCircle2 size={15} /></div>
      </div>
    </div>
  );
}
