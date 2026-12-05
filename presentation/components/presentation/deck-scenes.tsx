import { ArrowRight, Check, Database, RadioTower } from "lucide-react";
import type { CSSProperties } from "react";
import { tracedReading, traceSeries, type DeckSceneKind } from "@/content/presentation-deck";
import { OlapCube } from "@/components/dw/olap-cube";

function TraceIdentity({ label = "SOURCE EVENT" }: { label?: string }) {
  return <div className="deck-trace-identity"><span>{label}</span><code>{tracedReading.eventId}</code><small>{tracedReading.observedAt} · meter {tracedReading.meterId}</small></div>;
}

function SourceScene() {
  const fields = [
    ["event_id", tracedReading.eventId], ["meter_id", String(tracedReading.meterId)],
    ["timestamp", tracedReading.observedAt], ["voltage", tracedReading.voltageV],
    ["current", tracedReading.currentA], ["power_w", tracedReading.powerW], ["energy_kwh", tracedReading.energyKwh],
  ];
  return <div className="deck-scene deck-source-scene">
    <div className="deck-source-file">
      <div className="deck-window-label"><span>UCI / SEMICOLON TEXT → JSON</span><small>CHECKSUM VERIFIED</small></div>
      <div className="deck-source-file__raw"><span>16/12/2006</span><span>17:27:00</span><strong>5.388</strong><span>233.740</span><span>23.000</span></div>
      <div className="deck-source-file__json">{fields.map(([key, value], index) => <div key={key} style={{ "--field-index": index } as CSSProperties}><span>“{key}”</span><b>:</b><code>“{value}”</code></div>)}</div>
    </div>
    <div className="deck-source-packet" aria-hidden="true"><span>0.0898 kWh</span><i /></div>
    <TraceIdentity />
  </div>;
}

function CanonicalScene() {
  const mappings = [
    ["event_id", "sourceEventId", tracedReading.eventId],
    ["timestamp", "readingTimestampUtc", tracedReading.observedAt],
    ["power_w", "powerW", `${tracedReading.powerW} W`],
    ["energy_kwh", "energyKwh", `${tracedReading.energyKwh} kWh`],
    ["voltage + current", "measured channels", "233.740 V · 23.000 A"],
  ];
  return <div className="deck-scene deck-canonical-scene">
    <div className="deck-mapping-head"><span>SOURCE VOCABULARY</span><span>CANONICAL READING DTO</span></div>
    <div className="deck-mapping-list">{mappings.map(([source, target, value], index) => <div key={target} style={{ "--field-index": index } as CSSProperties}><code>{source}</code><span><i /><ArrowRight size={15} /></span><strong>{target}</strong><small>{value}</small></div>)}</div>
    <div className="deck-derivation"><span>DERIVATION RETAINED</span><strong>{tracedReading.derivation}</strong><small>Observation time ≠ replay reception time</small></div>
  </div>;
}

function CommitScene({ tick }: { tick: number }) {
  const phase = tick % 3;
  return <div className="deck-scene deck-commit-scene">
    <div className="deck-commit-lane">
      <div className={`deck-commit-node${phase >= 0 ? " is-active" : ""}`}><span>01 / VALIDATED DTO</span><strong>{tracedReading.energyKwh} kWh</strong><small>{tracedReading.eventId}</small></div>
      <ArrowRight aria-hidden="true" />
      <div className={`deck-commit-node${phase >= 1 ? " is-active" : ""}`}><span>02 / POSTGRESQL</span><Database size={22} /><strong>reading_id = {tracedReading.readingId}</strong><small>COMMIT · ACCEPTED</small></div>
      <ArrowRight aria-hidden="true" />
      <div className={`deck-commit-node${phase >= 2 ? " is-active" : ""}`}><span>03 / WORKSPACE</span><RadioTower size={22} /><strong>Post-commit SSE</strong><small>Same source identity + original UTC</small></div>
    </div>
    <div className="deck-commit-transaction"><span>TRANSACTION BOUNDARY</span><i /><strong>{phase < 1 ? "VALIDATING" : phase < 2 ? "COMMITTED → PUBLISH" : "VISIBLE AFTER COMMIT"}</strong></div>
    <TraceIdentity label="DURABLE OPERATIONAL IDENTITY" />
  </div>;
}

const alertStates = ["TRIGGERED", "OPEN", "ACKNOWLEDGED", "RESOLVED"] as const;
function AlertScene({ tick }: { tick: number }) {
  const stateIndex = tick % alertStates.length;
  return <div className="deck-scene deck-alert-scene">
    <div className="deck-alert-example"><span>SYNTHETIC WORKFLOW EXAMPLE</span><code>SIM-00007 · Meter 107</code></div>
    <div className="deck-alert-reading"><div><span>MEASURED</span><strong>19.85 <small>kWh</small></strong></div><div className="deck-alert-threshold"><i /><span>18.00 kWh THRESHOLD</span></div></div>
    <div className="deck-alert-states">{alertStates.map((state, index) => <div key={state} className={`${index < stateIndex ? "is-complete" : ""}${index === stateIndex ? " is-active" : ""}`}><span>{index < stateIndex ? <Check size={15} /> : String(index).padStart(2, "0")}</span><strong>{state}</strong><small>{index === 0 ? "Rule evaluated" : index === 1 ? "Operator review" : index === 2 ? "Ownership recorded" : "Terminal state"}</small></div>)}</div>
    <p className="deck-scene-note">An application threshold event—not a claim about household safety.</p>
  </div>;
}

function EtlScene({ tick }: { tick: number }) {
  const replay = tick % 2 === 1;
  return <div className="deck-scene deck-etl-scene">
    <div className="deck-etl-runs">
      {[0, 1].map((run) => <div className={`deck-etl-run${(run === 0 || replay) ? " is-running" : ""}`} key={run}><span>RUN 0{run + 1} · {run === 0 ? "FIRST LOAD" : "EXACT REPLAY"}</span><div><i /><b>{tracedReading.batchId}</b></div><small>{run === 0 || replay ? "Extract → quality → load → reconcile" : "Waiting for identical batch"}</small></div>)}
    </div>
    <div className="deck-etl-convergence"><span>source_reading_id</span><ArrowRight /><strong>ONE FACT PER SOURCE READING</strong></div>
    <div className="deck-etl-proof"><div><span>SOURCE EVENTS</span><strong>3,456</strong></div><div><span>FACT ROWS</span><strong>3,456</strong></div><div><span>COUNT DIFF</span><strong>0</strong></div><div><span>kWh DIFF</span><strong>0.0000</strong></div><small>MATCHED</small></div>
  </div>;
}

const dimensions = [
  { label: "DATE", value: "2006-12-16 · key 20061216" },
  { label: "TIME", value: "16:27 UTC · key 1627" },
  { label: "SITE", value: "Sceaux, France · key 4" },
  { label: "EQUIPMENT", value: "Residential aggregate · key 11" },
  { label: "METER", value: "UCI-SCEAUX-MAIN · key 11" },
  { label: "TARIFF", value: "ARCHIVE-COST-NA / XXX · key 3" },
] as const;
function StarScene() {
  return <div className="deck-scene deck-star-scene">
    <div className="deck-star-map">
      <svg viewBox="0 0 800 480" aria-hidden="true">{dimensions.map((_, index) => { const left = index < 3; const y = 85 + (index % 3) * 155; return <line key={index} x1={left ? 150 : 650} y1={y} x2="400" y2="240" />; })}</svg>
      <div className="deck-star-fact"><span>FACT {tracedReading.factId} · BATCH VERIFIED</span><strong>{tracedReading.energyKwh}<small> kWh</small></strong><code>source_reading_id = {tracedReading.readingId}</code><small>{tracedReading.observedAt}</small></div>
      {dimensions.map((dimension, index) => <div key={dimension.label} className={`deck-star-dimension deck-star-dimension--${index}`}><span>DIM</span><strong>{dimension.label}</strong><small>{dimension.value}</small></div>)}
      {dimensions.map((_, index) => <i key={`packet-${index}`} className={`deck-star-packet deck-star-packet--${index}`} aria-hidden="true" />)}
    </div>
    <div className="deck-star-grain"><span>DECLARED GRAIN</span><strong>{tracedReading.grain}</strong><small>Original observation time drives date + time keys.</small></div>
  </div>;
}

const finaleStages = [
  { label: "Source payload", record: "16/12/2006 · 17:27 Europe/Paris · 5.388 kW · 233.740 V · 23.000 A", note: "Measured UCI minute; source event UCI-20061216T162700Z-MAIN." },
  { label: "Canonical DTO", record: "sourceEventId + readingTimestampUtc 2006-12-16T16:27:00Z + energyKwh 0.0898", note: "5.388 measured mean kW × 1/60 h; observation time is retained." },
  { label: "PostgreSQL row", record: "reading_id 30 · source_event_id UCI-20061216T162700Z-MAIN · energy_kwh 0.0898", note: "Replay-specific accepted identity; commit precedes publication." },
  { label: "SSE event", record: "event telemetry · sourceEventId UCI-20061216T162700Z-MAIN · observedAt 16:27:00Z", note: "The post-commit workspace event preserves lineage and original UTC." },
  { label: "Fact row", record: "energy_fact_key 44 · source_reading_id 30 · energy_consumed_kwh 0.0898", note: "Persisted keys: date 20061216 · time 1627 · site 4 · equipment 11 · meter 11 · tariff 3." },
  { label: "Chart", record: "16:27 UTC → 0.0898 kWh · traced bar among eight consecutive real minutes", note: "The visual measure changes form, never source identity or observation time." },
] as const;

function DecisionScene({ tick }: { tick: number }) {
  const max = Math.max(...traceSeries.map((point) => point.energyKwh));
  const phase = Math.min(finaleStages.length, Math.floor(tick / 3));
  const complete = phase === finaleStages.length;
  const active = finaleStages[Math.min(phase, finaleStages.length - 1)];
  const elapsed = Math.min(tick, 26);
  return <div className={`deck-scene deck-decision-scene${complete ? " is-reconciled" : ""}`} data-finale-phase={complete ? "reconciliation" : active.label}>
    <div className="deck-finale-heading"><span>AUTOMATIC WHOLE-JOURNEY REPLAY · 26 SECONDS</span><strong>00:{String(elapsed).padStart(2, "0")} / 00:26</strong></div>
    <ol className="deck-finale-rail" aria-label="One reading through six representations">
      {finaleStages.map((stage, index) => <li key={stage.label} className={`${index < phase ? "is-complete" : ""}${index === phase ? " is-active" : ""}`}><span>{index < phase ? <Check size={11} /> : String(index + 1).padStart(2, "0")}</span><strong>{stage.label}</strong></li>)}
    </ol>
    <div className="deck-finale-record" aria-live="off">
      {complete ? <><span>EXECUTED ARCHIVE RECONCILIATION</span><strong>3,456 = 3,456</strong><code>0 count difference · 0.0000 kWh energy difference · MATCHED</code><small>Every accepted measured-archive reading reconciles to exactly one fact.</small></> : <><span>{String(phase + 1).padStart(2, "0")} / {active.label.toUpperCase()}</span><strong>{active.record}</strong><code>{tracedReading.eventId} · {tracedReading.observedAt}</code><small>{active.note}</small></>}
    </div>
    <div className={`deck-decision-chart${phase >= 5 ? " is-chart-active" : ""}`}>
      <div className="deck-chart-heading"><div><span>UCI MAIN METER · CONSECUTIVE REAL MINUTES</span><strong>Measured mean kW → interval kWh</strong></div><small>16:24–16:31 UTC</small></div>
      <div className="deck-chart-bars">{traceSeries.map((point, index) => <div key={point.time} className={point.time === "16:27" ? "is-traced" : ""}><span>{point.exact}</span><i style={{ "--bar-height": `${point.energyKwh / max * 100}%`, "--bar-index": index } as CSSProperties} /><strong>{point.time}</strong><small>{point.time === "16:27" ? "TRACED" : "UTC"}</small></div>)}</div>
    </div>
    <div className="deck-final-proof">
      <div><span>ACCEPTED READINGS</span><strong>3,456</strong><small>measured archive replay</small></div>
      <div><span>REAL DW FACTS</span><strong>3,456</strong><small>0 quarantine</small></div>
      <div><span>RECONCILIATION</span><strong>0 / 0.0000</strong><small>count / kWh difference</small></div>
      <div><span>ARCHIVE ENERGY</span><strong>1,022.6984</strong><small>kWh · no foreign EGP estimate</small></div>
    </div>
    <div className="deck-final-boundary"><span>MEASURED ARCHIVES ≠ SYNTHETIC DATASET</span><small>Finite local replay · no live-device or public-redeployment claim</small></div>
  </div>;
}

export function DeckScene({ kind, tick, playing, speed }: { kind: DeckSceneKind; tick: number; playing: boolean; speed: number }) {
  if (kind === "source") return <SourceScene />;
  if (kind === "canonical") return <CanonicalScene />;
  if (kind === "commit") return <CommitScene tick={tick} />;
  if (kind === "alert") return <AlertScene tick={tick} />;
  if (kind === "etl") return <EtlScene tick={tick} />;
  if (kind === "star") return <StarScene />;
  if (kind === "olap") return <OlapCube playing={playing} speed={speed} />;
  return <DecisionScene tick={tick} />;
}
