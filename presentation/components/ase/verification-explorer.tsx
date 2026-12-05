"use client";

import { ArrowRight, CheckCircle2, CircleAlert, ExternalLink, FileCheck2, FlaskConical, GitPullRequestArrow, Play, ShieldCheck, TestTube2, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { aseEvidenceRun, ciJobs, verificationSuites } from "@/content/ase";
import { EvidenceRef } from "./requirements-explorer";

export function evaluateThreshold(value: number, threshold = 18) {
  if (!Number.isFinite(value)) return { valid: false, triggered: false, outcome: "INVALID_INPUT", explanation: "A finite numeric kWh value is required." };
  if (value < 0) return { valid: false, triggered: false, outcome: "REJECTED_NEGATIVE", explanation: "Negative energy belongs to a separate invalid equivalence partition and must be rejected." };
  const triggered = value > threshold;
  return { valid: true, triggered, outcome: triggered ? "TRIGGERED · HIGH" : "NOT_TRIGGERED", explanation: `${value.toFixed(4)} ${triggered ? ">" : "≤"} ${threshold.toFixed(4)} kWh · strict greater-than comparison.` };
}

export function BvaExplorer() {
  const [raw, setRaw] = useState("18.0000");
  const numeric = raw.trim() === "" ? Number.NaN : Number(raw);
  const result = useMemo(() => evaluateThreshold(numeric), [numeric]);
  return <section className="ase-bva-lab" data-flow-target="bva-explorer" aria-labelledby="bva-title">
    <div className="ase-lab-heading"><div><span>EP + BVA · LOCAL EXPRESSION EVALUATOR</span><h3 id="bva-title">Probe the exact threshold boundary.</h3></div><span className="ase-local-badge"><FlaskConical size={14} />DEFAULT THRESHOLD · 18.0000 kWh</span></div>
    <div className="ase-bva-presets" aria-label="Boundary value presets">{["17.9999", "18.0000", "18.0001"].map((value) => <button type="button" key={value} className={raw === value ? "is-active" : ""} onClick={() => setRaw(value)} aria-pressed={raw === value}><span>{value}</span><small>{value === "17.9999" ? "just below" : value === "18.0000" ? "exactly at" : "just above"}</small></button>)}</div>
    <div className="ase-bva-workbench"><label><span>Energy reading · kWh</span><input value={raw} onChange={(event) => setRaw(event.target.value)} inputMode="decimal" aria-describedby="bva-result" /></label><div className="ase-expression"><code>energyKwh.compareTo(effectiveThreshold) &gt; 0</code><span>Meter-specific threshold overrides the default when present.</span></div><div id="bva-result" className={`ase-bva-result${result.triggered ? " is-triggered" : ""}${!result.valid ? " is-invalid" : ""}`} aria-live="polite"><span>{result.valid ? "RULE EVALUATION" : "INPUT PARTITION"}</span><strong>{result.outcome}</strong><p>{result.explanation}</p></div></div>
    <div className="ase-partition-table"><table><caption>Equivalence partitions and boundary representatives</caption><thead><tr><th>Partition</th><th>Representative</th><th>Expected result</th><th>Technique</th></tr></thead><tbody><tr><td>Valid, below/equal threshold</td><td><code>17.9999 / 18.0000</code></td><td>Not triggered</td><td>EP + BVA</td></tr><tr><td>Valid, above threshold</td><td><code>18.0001</code></td><td>Triggered · HIGH</td><td>EP + BVA</td></tr><tr><td>Negative energy</td><td><code>−0.0001</code></td><td>Rejected before rule persistence</td><td>Invalid EP</td></tr><tr><td>Three same-meter high intervals</td><td><code>14.5 + 15.1 + 16.2</code></td><td>Triggered · CRITICAL</td><td>Decision testing</td></tr></tbody></table></div>
    <p className="ase-local-explanation">This explorer evaluates the documented comparison in the browser. It is not represented as a JUnit run; the actual assertions are in the test class below.</p>
    <EvidenceRef path="backend/src/test/java/com/smartenergy/rules/RuleEngineEpBvaDecisionTest.java" label="Actual BVA, decision and OCP assertions" />
  </section>;
}

export function VerificationExplorer() {
  const [suiteId, setSuiteId] = useState<(typeof verificationSuites)[number]["id"]>("boundaries");
  const suite = verificationSuites.find((item) => item.id === suiteId) ?? verificationSuites[0];
  return <div className="ase-verification-explorer">
    <section className="ase-suite-lab" data-flow-target="verification-suites" aria-labelledby="suite-title">
      <div className="ase-lab-heading"><div><span>VERIFICATION TECHNIQUE → FAILURE HYPOTHESIS</span><h3 id="suite-title">Choose what could break. Then choose the test.</h3></div><TestTube2 size={25} /></div>
      <div className="ase-suite-tabs" role="tablist" aria-label="Verification suites">{verificationSuites.map((item) => <button type="button" role="tab" key={item.id} aria-selected={suite.id === item.id} className={suite.id === item.id ? "is-active" : ""} onClick={() => setSuiteId(item.id)}><span>{item.label}</span><strong>{item.title}</strong></button>)}</div>
      <article className="ase-suite-detail" role="tabpanel" aria-live="polite"><div><span>SELECTED SUITE</span><h4>{suite.title}</h4><p>{suite.scope}</p></div><div><span>OBSERVED / CANONICAL SCOPE</span><strong>{suite.result}</strong><code>{suite.artifact}</code></div></article>
    </section>
    <BvaExplorer />
    <section className="ase-ci-pipeline" data-flow-target="ci-pipeline" aria-labelledby="ci-title">
      <div className="ase-lab-heading"><div><span>EXECUTED CONTINUOUS INTEGRATION</span><h3 id="ci-title">Four jobs. Independent evidence.</h3></div><a href={`https://github.com/vdtafury/smart-energy-platform/actions/runs/${aseEvidenceRun}`} target="_blank" rel="noreferrer" className="ase-run-link"><GitPullRequestArrow size={15} />Run {aseEvidenceRun}<ExternalLink size={13} /></a></div>
      <div className="ase-ci-source"><span>COMMIT</span><code>6d74a0a8205e8da47ee1007d77bbc253d998d221</code><strong>PASSED</strong></div>
      <div className="ase-ci-jobs">{ciJobs.map((job, index) => <article key={job.name}><div><span>JOB {String(index + 1).padStart(2, "0")}</span><CheckCircle2 size={18} /></div><h4>{job.name}</h4><p>{job.proof}</p><small>PASSED IN REFERENCED RUN</small></article>)}</div>
      <div className="ase-integration-chain"><div><Play size={16} /><span>HTTP</span><strong>Authenticated source request</strong></div><ArrowRight size={17} /><div><FileCheck2 size={16} /><span>POSTGRESQL</span><strong>Durable reading + outcome</strong></div><ArrowRight size={17} /><div><ShieldCheck size={16} /><span>RULES</span><strong>Alert when triggered</strong></div><ArrowRight size={17} /><div><CheckCircle2 size={16} /><span>SSE + RELOAD</span><strong>Post-commit event + durable state</strong></div></div>
      <p className="ase-model-note">The linked run is the last completed baseline before this ASE chapter work. The current revision must earn a new CI run; this page never labels an unexecuted local change as passed.</p>
    </section>
    <section className="ase-verification-boundaries" data-flow-target="verification-boundaries" aria-labelledby="verification-boundaries-title"><div><CircleAlert size={23} /><span>OPEN VERIFICATION SCOPE</span><h3 id="verification-boundaries-title">What a green build still cannot prove.</h3></div><div>{[{ title: "NFR-001 performance", body: "No approved concurrency profile or measured p95 latency report; do not claim <500 ms compliance." }, { title: "External delivery", body: "Notification remains simulated; no SMTP, SMS or push provider has been configured and tested." }, { title: "Physical and public runtime", body: "Historical replay and local/CI SSE are not physical-device or public-hosting evidence." }, { title: "Academic sign-off", body: "SRS stakeholder approval, instructor substitutions and final assessment remain human decisions." }].map((item) => <article key={item.title}><XCircle size={16} /><h4>{item.title}</h4><p>{item.body}</p></article>)}</div></section>
  </div>;
}
