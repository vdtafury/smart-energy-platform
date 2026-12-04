"use client";

import { ArrowDown, ArrowRight, Box, Braces, Database, Pause, Play, RotateCcw, SkipBack, SkipForward, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { EvidenceRef } from "./requirements-explorer";

const balanceRows = [
  ["Smart Meter → System", "Meter Reading", "Smart Meter → 1.0", "Meter Reading"],
  ["Site Operator → System", "Alert Action", "Site Operator → 2.0", "Alert Action"],
  ["Analyst → System", "Query Filter", "Analyst → 4.0", "Query Filter"],
  ["System → Smart Meter", "Ingestion Ack", "1.0 → Smart Meter", "Ingestion Ack"],
  ["System → Site Operator", "Alert Status", "2.0 → Site Operator", "Alert Status"],
  ["System → Analyst", "BI Report", "4.0 → Analyst", "BI Report"],
] as const;

const classes = [
  { id: "rule", name: "ConsumptionRule", stereotype: "interface", members: ["+ ruleCode(): String", "+ evaluate(current, history): RuleEvaluationResult"], responsibility: "Defines the common polymorphic contract for every consumption policy.", relation: "Implemented by both concrete rule strategies." },
  { id: "threshold", name: "ThresholdBreachRule", stereotype: "component", members: ["− thresholdKwh: BigDecimal", "+ evaluate(...): RuleEvaluationResult"], responsibility: "Triggers only when current energy strictly exceeds the effective meter/default threshold.", relation: "Realizes ConsumptionRule; does not own alert persistence." },
  { id: "sustained", name: "SustainedHighConsumptionRule", stereotype: "component", members: ["− thresholdKwh: BigDecimal", "− requiredConsecutiveCount: int", "+ evaluate(...): RuleEvaluationResult"], responsibility: "Filters recent history to the same meter and checks the required consecutive high intervals.", relation: "Realizes ConsumptionRule; isolates temporal policy." },
  { id: "engine", name: "RuleEngineService", stereotype: "service", members: ["− rules: List<ConsumptionRule>", "+ evaluateTriggered(...): List<Result>"], responsibility: "Evaluates all injected rules polymorphically and returns only triggered results.", relation: "Aggregates ConsumptionRule; closed to new-rule orchestration edits." },
  { id: "alerts", name: "AlertLifecycleService", stereotype: "service", members: ["+ createAlert(reading, evaluation)", "+ acknowledge(alertId, actor)", "+ resolve(alertId, actor, note)"], responsibility: "Coordinates durable alert creation and legal lifecycle commands.", relation: "Uses NotificationSender and enforces AlertStatus transitions." },
  { id: "status", name: "AlertStatus", stereotype: "enumeration", members: ["OPEN", "ACKNOWLEDGED", "RESOLVED", "+ canTransitionTo(target): boolean"], responsibility: "Owns the legal transition table; null, same-state and terminal transitions return false.", relation: "Used by the Alert aggregate before mutation." },
  { id: "notification", name: "NotificationSender", stereotype: "interface", members: ["+ send(alert, correlationId): Receipt"], responsibility: "Abstracts notification delivery from alert workflow.", relation: "MockNotificationAdapter returns explicitly SIMULATED receipts." },
] as const;

const sequence = [
  { actor: "Client", target: "Controller", label: "POST /api/v1/readings", detail: "The command carries UTC observation time, meter identity and kWh.", evidence: "Transport input" },
  { actor: "Controller", target: "Authorization", label: "assertCanAccessSite(auth, siteId)", detail: "Site scope is checked before domain work; denial becomes 403.", evidence: "Authorization boundary" },
  { actor: "Controller", target: "Reading service", label: "ingest(reading)", detail: "The controller delegates business behavior instead of owning it.", evidence: "Service boundary" },
  { actor: "Reading service", target: "PostgreSQL op.*", label: "Check / insert · UQ meter + instant", detail: "The unique constraint is the final guard against concurrent duplicate inserts.", evidence: "Idempotent persistence" },
  { actor: "Reading service", target: "Rule engine", label: "evaluateTriggered(current, history)", detail: "All registered ConsumptionRule strategies evaluate the accepted reading.", evidence: "Polymorphic dispatch" },
  { actor: "Reading service", target: "Alert service", label: "createAlert(reading, evaluation) [triggered]", detail: "The optional path creates a durable OPEN alert with rule, threshold and measured value.", evidence: "Conditional alert" },
  { actor: "Alert service", target: "Notification adapter", label: "send(alert, correlationId)", detail: "The receipt and persisted notification audit say SIMULATED; no external delivery is claimed.", evidence: "Explicit simulation" },
  { actor: "Controller", target: "Client", label: "201 CREATED / 200 DUPLICATE_IGNORED", detail: "The outcome communicates whether new state was created or an exact retry was ignored.", evidence: "Explicit outcome" },
] as const;

export function DfdExplorer() {
  const [view, setView] = useState<"context" | "level0">("context");
  return <section className="ase-model-panel" data-flow-target="dfd-model" aria-labelledby="dfd-title">
    <div className="ase-lab-heading"><div><span>BALANCED DATA FLOW DIAGRAMS</span><h3 id="dfd-title">One boundary. Two levels of detail.</h3></div><div className="ase-segmented" aria-label="DFD level"><button type="button" data-flow-activate="true" className={view === "context" ? "is-active" : ""} onClick={() => setView("context")} aria-pressed={view === "context"}>Context · 0</button><button type="button" data-flow-activate="true" className={view === "level0" ? "is-active" : ""} onClick={() => setView("level0")} aria-pressed={view === "level0"}>Level 0 · 1.0–4.0</button></div></div>
    {view === "context" ? <div className="ase-context-diagram" aria-label="Context DFD with three external entities and one system process">
      {[{ name: "Smart Meter", input: "Meter Reading", output: "Ingestion Ack" }, { name: "Site Operator", input: "Alert Action", output: "Alert Status" }, { name: "Energy Analyst", input: "Query Filter", output: "BI Report" }].map((actor) => <div className="ase-context-row" key={actor.name}><div className="ase-external"><UserRound size={17} /><strong>{actor.name}</strong><span>External entity</span></div><div className="ase-flow-pair"><span>{actor.input}<ArrowRight size={15} /></span><span><ArrowRight size={15} />{actor.output}</span></div><div className="ase-system-node"><Box size={19} /><strong>0</strong><span>Smart Energy Management System</span><small>Zero data stores at context level</small></div></div>)}
    </div> : <div className="ase-level0" aria-label="Level zero DFD with four processes and two stores">
      <div className="ase-process-flow">
        {[{ n: "1.0", name: "Ingest and Validate Reading", input: "Meter Reading", output: "Validated Reading / Ack" }, { n: "2.0", name: "Evaluate Rules and Manage Alerts", input: "Reading + Alert Action", output: "Alert Record / Status" }, { n: "3.0", name: "Transform, Quarantine and Load Warehouse", input: "Incremental Reading Batch", output: "Fact + Quarantine Records" }, { n: "4.0", name: "Generate OLAP and Cost Insights", input: "Analytical Views + Query Filter", output: "BI Report" }].map((process, index) => <div className="ase-process-wrap" key={process.n}><article className="ase-process"><span>{process.n}</span><strong>{process.name}</strong><small>IN · {process.input}</small><small>OUT · {process.output}</small></article>{index < 3 && <ArrowRight className="ase-process-arrow" size={20} aria-hidden="true" />}</div>)}
      </div>
      <div className="ase-store-flow"><div><Database size={18} /><strong>D1 · Operational Store</strong><code>op.*</code><span>1.0 writes accepted readings · 2.0 writes alerts / reads history · 3.0 reads increments</span></div><ArrowDown size={18} /><div><Database size={18} /><strong>D2 · Energy Data Warehouse</strong><code>dw.*</code><span>3.0 writes facts/quarantine · 4.0 reads analytical views</span></div></div>
    </div>}
    <div className="ase-balance"><div className="ase-balance__verdict"><span>CONSERVATION CHECK</span><strong>3 inputs = 3 inputs</strong><strong>3 outputs = 3 outputs</strong><small>BALANCED · six external flows preserved</small></div><div className="ase-table-scroll"><table><caption className="sr-only">Context and Level-0 DFD balancing audit</caption><thead><tr><th>Context interface</th><th>Flow</th><th>Level-0 interface</th><th>Verdict</th></tr></thead><tbody>{balanceRows.map((row) => <tr key={row[0]}><td>{row[0]}</td><td><code>{row[1]}</code></td><td>{row[2]}</td><td><span className="ase-balanced">✓ {row[1] === row[3] ? "MATCH" : "CHECK"}</span></td></tr>)}</tbody></table></div></div>
    <EvidenceRef path="docs/architecture/diagrams/SYSTEM_DIAGRAMS.md · sections 1–2" label="Canonical Mermaid + balancing audit" />
  </section>;
}

export function UmlExplorer() {
  const [selectedId, setSelectedId] = useState("engine");
  const selected = classes.find((item) => item.id === selectedId) ?? classes[0];
  return <section className="ase-model-panel" data-flow-target="uml-model" aria-labelledby="uml-title">
    <div className="ase-lab-heading"><div><span>UML CLASS MODEL</span><h3 id="uml-title">Select a responsibility, not just a box.</h3></div><span className="ase-local-badge"><Braces size={14} />CANONICAL STRUCTURE</span></div>
    <div className="ase-uml-layout"><div className="ase-class-map" aria-label="UML classes">{classes.map((item) => <button type="button" key={item.id} className={selected.id === item.id ? "is-active" : ""} onClick={() => setSelectedId(item.id)} aria-pressed={selected.id === item.id}><span>«{item.stereotype}»</span><strong>{item.name}</strong><small>{item.members[0]}</small></button>)}</div><article className="ase-class-detail" aria-live="polite"><span>«{selected.stereotype}»</span><h4>{selected.name}</h4><div>{selected.members.map((member) => <code key={member}>{member}</code>)}</div><section><span>RESPONSIBILITY</span><p>{selected.responsibility}</p></section><section><span>RELATIONSHIP</span><p>{selected.relation}</p></section></article></div>
    <div className="ase-relation-legend"><span><i>◁</i> realization</span><span><i>◇</i> aggregation</span><span><i>→</i> dependency</span><p>RuleEngineService depends on the abstraction, not a hard-coded list of concrete rule classes.</p></div>
    <EvidenceRef path="docs/architecture/diagrams/SYSTEM_DIAGRAMS.md · section 3" />
  </section>;
}

export function SequenceExplorer() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = sequence[index];
  useEffect(() => {
    if (!playing || reduceMotion) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % sequence.length), 2400);
    return () => window.clearInterval(timer);
  }, [playing, reduceMotion]);
  function replay() { setIndex(0); setPlaying(false); }
  return <section className="ase-model-panel" data-flow-target="sequence-model" aria-labelledby="sequence-title">
    <div className="ase-lab-heading"><div><span>UML SEQUENCE · EXPLANATORY TRACE</span><h3 id="sequence-title">A reading crosses each collaborator in order.</h3></div><div className="ase-sequence-controls"><button type="button" aria-label="Previous sequence message" onClick={() => { setPlaying(false); setIndex((index - 1 + sequence.length) % sequence.length); }}><SkipBack size={15} /></button><button type="button" aria-label={playing ? "Pause sequence" : "Play sequence"} disabled={Boolean(reduceMotion)} onClick={() => setPlaying((value) => !value)}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? "Pause" : "Play"}</button><button type="button" aria-label="Next sequence message" onClick={() => { setPlaying(false); setIndex((index + 1) % sequence.length); }}><SkipForward size={15} /></button><button type="button" aria-label="Reset sequence" onClick={replay}><RotateCcw size={15} /></button></div></div>
    <div className="ase-sequence-stage">
      <div className="ase-sequence-lifelines" aria-hidden="true">{["Client", "Controller", "Authorization", "Reading service", "PostgreSQL", "Rule engine", "Alert service", "Notification"].map((actor) => <span key={actor}>{actor}<i /></span>)}</div>
      <ol className="ase-sequence-messages">{sequence.map((message, messageIndex) => <li key={message.label} className={`${messageIndex === index ? "is-active" : ""}${messageIndex < index ? " is-complete" : ""}`}><button type="button" onClick={() => { setPlaying(false); setIndex(messageIndex); }} aria-current={messageIndex === index ? "step" : undefined}><span>{String(messageIndex + 1).padStart(2, "0")}</span><strong>{message.actor} → {message.target}</strong><small>{message.label}</small></button></li>)}</ol>
    </div>
    <article className="ase-sequence-detail" aria-live="polite"><span>MESSAGE {index + 1} / {sequence.length} · {current.evidence}</span><h4>{current.label}</h4><p>{current.detail}</p><div><code>{current.actor}</code><ArrowRight size={18} /><code>{current.target}</code></div></article>
    <p className="ase-model-note">This is an interactive rendering of the canonical reading-ingestion sequence, not a captured network trace. The separate multi-source telemetry path additionally publishes authenticated SSE only after transaction commit.</p>
    <EvidenceRef path="docs/architecture/diagrams/SYSTEM_DIAGRAMS.md · section 4" />
  </section>;
}
