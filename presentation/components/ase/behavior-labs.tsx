"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, KeyRound, LockKeyhole, RotateCcw, ShieldCheck, UserCheck, XCircle } from "lucide-react";
import { useState } from "react";
import { EvidenceRef } from "./requirements-explorer";

export type IngestionScenario = "new" | "duplicate-source" | "duplicate-natural" | "invalid";
export function decideIngestion(scenario: IngestionScenario) {
  if (scenario === "new") return { http: "201", outcome: "CREATED", accepted: true, detail: "A valid new canonical reading and its ACCEPTED source outcome persist; triggered rules may create an alert.", color: "accepted" };
  if (scenario === "invalid") return { http: "400", outcome: "REJECTED", accepted: false, detail: "Invalid measurement or payload shape is rejected. Source ingestion retains a rejected outcome without creating an energy reading.", color: "rejected" };
  return { http: "200", outcome: "DUPLICATE_IGNORED", accepted: false, detail: scenario === "duplicate-source" ? "The same source ID + source event ID returns its original outcome; no second reading or alert is created." : "The same meter ID + UTC observation instant is constrained by UNIQUE; an exact retry cannot create a second reading.", color: "duplicate" };
}

const scenarioCopy: { id: IngestionScenario; label: string; input: string }[] = [
  { id: "new", label: "Valid new event", input: "UCI-…-001 · meter 30 · 16:27Z · 0.0898 kWh" },
  { id: "duplicate-source", label: "Same source event", input: "Repeat source ID + source event ID" },
  { id: "duplicate-natural", label: "Same meter + instant", input: "Repeat canonical natural key" },
  { id: "invalid", label: "Negative energy", input: "energyKwh = −0.0100 kWh" },
];

export function IngestionDecisionLab() {
  const [scenario, setScenario] = useState<IngestionScenario>("new");
  const [run, setRun] = useState<IngestionScenario>("new");
  const selected = scenarioCopy.find((item) => item.id === scenario) ?? scenarioCopy[0];
  const result = decideIngestion(run);
  return <section className="ase-behavior-panel" data-flow-target="ingestion-decision" aria-labelledby="ingestion-decision-title">
    <div className="ase-lab-heading"><div><span>FR-002 + FR-003 · LOCAL DECISION EXPLORER</span><h3 id="ingestion-decision-title">One attempt. One explicit outcome.</h3></div><span className="ase-local-badge">TEACHING MODEL · NOT AN API CALL</span></div>
    <div className="ase-ingestion-layout"><div className="ase-scenario-list" aria-label="Ingestion scenarios">{scenarioCopy.map((item) => <button type="button" key={item.id} className={scenario === item.id ? "is-active" : ""} onClick={() => setScenario(item.id)} aria-pressed={scenario === item.id}><span>{item.label}</span><small>{item.input}</small></button>)}<button type="button" className="ase-run-button" onClick={() => setRun(scenario)}>Evaluate scenario<ArrowRight size={15} /></button></div><div className="ase-decision-flow"><div><span>INPUT</span><strong>{selected.label}</strong><small>{selected.input}</small></div><ArrowRight size={19} /><div><span>GUARDS</span><strong>Validate → identify → persist</strong><small>Source identity + meter/instant uniqueness</small></div><ArrowRight size={19} /><div className={`is-${result.color}`} aria-live="polite"><span>HTTP {result.http}</span><strong>{result.outcome}</strong><small>{result.accepted ? "Accepted energy increases" : "No additional accepted energy"}</small></div></div><p className="ase-decision-explanation">{result.detail}</p></div>
    <EvidenceRef path="backend/src/main/java/com/smartenergy/{ingestion,telemetry}/ + integration tests" label="Real implementation and executed test scope" />
  </section>;
}

export type TeachingAlertState = "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
export type AlertCommand = "ACKNOWLEDGE" | "RESOLVE";
export function applyAlertCommand(state: TeachingAlertState, command: AlertCommand) {
  if (command === "ACKNOWLEDGE" && state === "OPEN") return { accepted: true, state: "ACKNOWLEDGED" as const, message: "OPEN → ACKNOWLEDGED · actor and acknowledgement time recorded." };
  if (command === "RESOLVE" && state !== "RESOLVED") return { accepted: true, state: "RESOLVED" as const, message: `${state} → RESOLVED · actor, resolution note and time recorded.` };
  return { accepted: false, state, message: `${command} rejected in ${state} · ${state === "RESOLVED" ? "RESOLVED is terminal." : "Only OPEN can be acknowledged."}` };
}

export function AlertStateLab() {
  const [state, setState] = useState<TeachingAlertState>("OPEN");
  const [history, setHistory] = useState([{ accepted: true, text: "Rule triggered · alert created in OPEN." }]);
  function dispatch(command: AlertCommand) {
    const result = applyAlertCommand(state, command);
    setState(result.state);
    setHistory((items) => [...items, { accepted: result.accepted, text: result.message }]);
  }
  function reset() { setState("OPEN"); setHistory([{ accepted: true, text: "Rule triggered · alert created in OPEN." }]); }
  return <section className="ase-behavior-panel" data-flow-target="alert-state-lab" aria-labelledby="alert-state-title">
    <div className="ase-lab-heading"><div><span>FR-005 · STATE-TRANSITION EXPLORER</span><h3 id="alert-state-title">The transition guard runs before mutation.</h3></div><button type="button" className="ase-reset-button" onClick={reset}><RotateCcw size={14} />Reset scenario</button></div>
    <p className="ase-local-explanation">Local teaching state only. It does not change the operational product or claim a persisted API action; the cited JUnit and live integration tests verify the real implementation.</p>
    <div className="ase-state-machine" aria-label={`Current alert state ${state}`}>
      {(["OPEN", "ACKNOWLEDGED", "RESOLVED"] as const).map((item, index) => <div className="ase-state-wrap" key={item}><div className={`ase-state-node${state === item ? " is-active" : ""}${item === "RESOLVED" ? " is-terminal" : ""}`}><span>{index === 0 ? "START" : index === 2 ? "TERMINAL" : "WORKING"}</span><strong>{item}</strong><small>{item === "OPEN" ? "Needs review" : item === "ACKNOWLEDGED" ? "Operator owned" : "No further transitions"}</small></div>{index < 2 && <div className="ase-state-arrow"><span>{index === 0 ? "acknowledge" : "resolve"}</span><ArrowRight size={20} /></div>}</div>)}
    </div>
    <div className="ase-direct-transition"><span>OPEN</span><ArrowRight size={16} /><strong>resolve(actor, note)</strong><ArrowRight size={16} /><span>RESOLVED</span><small>Direct resolution is also legal.</small></div>
    <div className="ase-alert-workbench"><div className="ase-alert-commands"><span>CURRENT STATE · <strong>{state}</strong></span><button type="button" onClick={() => dispatch("ACKNOWLEDGE")}><UserCheck size={16} />Acknowledge</button><button type="button" onClick={() => dispatch("RESOLVE")}><CheckCircle2 size={16} />Resolve</button><p>Try Acknowledge twice, or any command after Resolve: the rejected command must leave the state unchanged.</p></div><ol className="ase-transition-history" aria-live="polite" aria-label="Alert transition history">{history.map((item, index) => <li key={`${index}-${item.text}`} className={item.accepted ? "is-accepted" : "is-rejected"}>{item.accepted ? <CheckCircle2 size={14} /> : <XCircle size={14} />}<span>{item.text}</span></li>)}</ol></div>
    <EvidenceRef path="backend/src/test/java/com/smartenergy/alerts/AlertLifecycleStateTransitionTest.java" label="Two focused state-transition tests" />
  </section>;
}

export type Actor = "ADMIN" | "CAIRO_OPERATOR" | "ANONYMOUS";
export function authorizeSite(actor: Actor, site: 1 | 2) {
  if (actor === "ANONYMOUS") return { status: 401, verdict: "UNAUTHENTICATED", detail: "Spring Security rejects the transport request before site authorization." };
  if (actor === "ADMIN" || site === 1) return { status: 200, verdict: "AUTHORIZED", detail: actor === "ADMIN" ? "ROLE_ADMIN may access any registered site." : "The Cairo operator has an explicit assignment to Site 1." };
  return { status: 403, verdict: "FORBIDDEN_SITE_ACCESS", detail: "ROLE_SITE_USER is authenticated but has no assignment to Site 2; object ownership is enforced server-side." };
}

export function AuthorizationLab() {
  const [actor, setActor] = useState<Actor>("CAIRO_OPERATOR");
  const [site, setSite] = useState<1 | 2>(1);
  const result = authorizeSite(actor, site);
  return <section className="ase-behavior-panel" data-flow-target="authorization-lab" aria-labelledby="authorization-title">
    <div className="ase-lab-heading"><div><span>FR-007 + NFR-002 · SITE ISOLATION</span><h3 id="authorization-title">Authentication answers who. Scope answers where.</h3></div><span className="ase-local-badge"><LockKeyhole size={14} />DECISION TABLE</span></div>
    <div className="ase-auth-lab"><div className="ase-auth-controls"><fieldset><legend>Actor</legend>{([{ id: "ADMIN", label: "Administrator", scope: "ROLE_ADMIN · all sites" }, { id: "CAIRO_OPERATOR", label: "Cairo operator", scope: "ROLE_SITE_USER · Site 1" }, { id: "ANONYMOUS", label: "Anonymous", scope: "No authenticated identity" }] as const).map((item) => <button type="button" key={item.id} className={actor === item.id ? "is-active" : ""} onClick={() => setActor(item.id)} aria-pressed={actor === item.id}><KeyRound size={15} /><span><strong>{item.label}</strong><small>{item.scope}</small></span></button>)}</fieldset><fieldset><legend>Target site</legend><button type="button" className={site === 1 ? "is-active" : ""} onClick={() => setSite(1)} aria-pressed={site === 1}>Site 1 · Cairo</button><button type="button" className={site === 2 ? "is-active" : ""} onClick={() => setSite(2)} aria-pressed={site === 2}>Site 2 · Alexandria</button></fieldset></div><div className={`ase-auth-result is-${result.status}`} aria-live="polite"><span>EXPECTED HTTP RESULT</span><strong>{result.status}</strong><h4>{result.verdict}</h4><p>{result.detail}</p><code>assertCanAccessSite(auth, {site})</code><small>{actor === "ANONYMOUS" ? "Security filter chain · before controller" : "SiteAccessAuthorizationService · server-side"}</small></div></div>
    <div className="ase-auth-matrix"><table><caption>Authorization decision table used by the teaching explorer</caption><thead><tr><th>Actor</th><th>Site 1</th><th>Site 2</th><th>Control</th></tr></thead><tbody>{(["ADMIN", "CAIRO_OPERATOR", "ANONYMOUS"] as const).map((item) => <tr key={item}><th>{item}</th>{([1, 2] as const).map((target) => { const cell = authorizeSite(item, target); return <td key={target}><span className={`is-${cell.status}`}>{cell.status} · {cell.status === 200 ? "ALLOW" : "DENY"}</span></td>; })}<td>{item === "ANONYMOUS" ? "Security filter" : "Role + user_site_access"}</td></tr>)}</tbody></table></div>
    <EvidenceRef path="backend/src/test/java/com/smartenergy/security/SiteAccessAuthorizationTest.java + SecurityConfig.java" label="Authorization unit and transport evidence" />
  </section>;
}

export function SecurityBoundaries() {
  const threats = [
    ["SEC-01", "Cross-site object reference", "Central site-access assertion + deny tests", "CONTROL VERIFIED"],
    ["SEC-02", "Credential exposure", "BCrypt in Spring; encrypted HttpOnly BFF session; secrets outside Git", "CONTROL IMPLEMENTED"],
    ["SEC-03", "Malformed telemetry", "DTO validation, canonical adapters, explicit rejected outcomes", "CONTROL VERIFIED"],
    ["SEC-04", "Replay / duplication", "Source-event idempotency + canonical natural-key UNIQUE", "CONTROL VERIFIED"],
    ["SEC-05", "Misleading notification", "Receipt and UI explicitly say SIMULATED; no SMTP/SMS claim", "BOUNDARY EXPLICIT"],
  ] as const;
  return <section className="ase-security-boundaries" data-flow-target="security-boundaries" aria-labelledby="security-boundaries-title"><div className="ase-lab-heading"><div><span>THREAT MODEL + EVIDENCE LIMITS</span><h3 id="security-boundaries-title">Controls and simulations are not interchangeable.</h3></div><ShieldCheck size={25} /></div><div className="ase-threat-grid">{threats.map(([id, threat, control, status]) => <article key={id}><span>{id}</span><h4>{threat}</h4><p>{control}</p><small>{status}</small></article>)}</div><aside><AlertTriangle size={20} /><div><strong>Explicitly not demonstrated</strong><p>Real SMTP/SMS/push delivery, a public production deployment, physical smart meters and public Internet exposure are not evidenced by local teaching scenarios or CI.</p></div></aside><EvidenceRef path="docs/security/SECURITY_ANALYSIS.md + backend/.../alerts/NotificationSender.java" /></section>;
}
