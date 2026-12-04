"use client";

import { ArrowRight, Box, CheckCircle2, Code2, GitBranch, Layers3, ShieldCheck, XCircle } from "lucide-react";
import { useState } from "react";
import { architectureLayers, designPatterns } from "@/content/ase";
import { EvidenceRef } from "./requirements-explorer";

export function ArchitectureExplorer() {
  const [layerId, setLayerId] = useState<(typeof architectureLayers)[number]["id"]>("domain");
  const [patternId, setPatternId] = useState<(typeof designPatterns)[number]["id"]>("strategy");
  const layer = architectureLayers.find((item) => item.id === layerId) ?? architectureLayers[0];
  const pattern = designPatterns.find((item) => item.id === patternId) ?? designPatterns[0];

  return <div className="ase-architecture-explorer">
    <section className="ase-architecture-layers" data-flow-target="architecture-layers" aria-labelledby="architecture-layers-title">
      <div className="ase-lab-heading"><div><span>MODULAR MONOLITH + SEPARATE ANALYTICAL PROCESSING</span><h3 id="architecture-layers-title">Five responsibilities. Explicit ownership.</h3></div><span className="ase-local-badge"><Layers3 size={14} />SELECT A LAYER</span></div>
      <div className="ase-layer-layout"><div className="ase-layer-stack">{architectureLayers.map((item, index) => <div key={item.id}><button type="button" className={layer.id === item.id ? "is-active" : ""} onClick={() => setLayerId(item.id)} aria-pressed={layer.id === item.id}><span>{String(index + 1).padStart(2, "0")}</span><Box size={17} /><strong>{item.label}</strong><ArrowRight size={15} /></button>{index < architectureLayers.length - 1 && <i aria-hidden="true" />}</div>)}</div><article className="ase-layer-detail" aria-live="polite"><span>{layer.label}</span><h4>{layer.title}</h4><p>{layer.responsibility}</p><dl><div><dt><CheckCircle2 size={14} />Allowed responsibility</dt><dd>{layer.allowed}</dd></div><div><dt><XCircle size={14} />Boundary violation to avoid</dt><dd>{layer.forbidden}</dd></div></dl><code>{layer.artifact}</code></article></div>
    </section>

    <section className="ase-dependency-panel" data-flow-target="dependency-direction" aria-labelledby="dependency-title">
      <div><span>DEPENDENCY DIRECTION</span><h3 id="dependency-title">One write authority. One analytical direction.</h3><p>The frontend presents decisions; the operational backend owns them. The ETL reads operational history and writes only the analytical schema.</p></div>
      <div className="ase-dependency-map" aria-label="Permitted dependency path">
        <div><span>EXPERIENCE</span><strong>Next.js</strong><small>Same-origin live calls</small></div><ArrowRight size={20} /><div><span>DOMAIN + API</span><strong>Spring Boot</strong><small>Validates · authorizes · writes</small></div><ArrowRight size={20} /><div><span>OPERATIONAL</span><strong>op.*</strong><small>Durable source of history</small></div><ArrowRight size={20} /><div><span>ETL + OLAP</span><strong>dw.*</strong><small>Reads op.* · writes dw.*</small></div>
      </div>
      <div className="ase-dependency-rules"><span><CheckCircle2 size={16} /><strong>Allowed</strong> ETL reads the governed operational export; backend writes op.* through services.</span><span><XCircle size={16} /><strong>Rejected</strong> Browser → database, ETL → operational alert writes, backend → dw.* writes.</span></div>
    </section>

    <section className="ase-pattern-lab" data-flow-target="design-patterns" aria-labelledby="patterns-title">
      <div className="ase-lab-heading"><div><span>DESIGN PATTERNS IN THE ACTUAL CODE</span><h3 id="patterns-title">Variation point → pattern → proof.</h3></div><GitBranch size={24} /></div>
      <div className="ase-pattern-tabs" role="tablist" aria-label="Design patterns">{designPatterns.map((item) => <button type="button" role="tab" key={item.id} aria-selected={pattern.id === item.id} className={pattern.id === item.id ? "is-active" : ""} onClick={() => setPatternId(item.id)}><Code2 size={16} />{item.label}</button>)}</div>
      <article className="ase-pattern-detail" role="tabpanel"><div className="ase-pattern-detail__copy"><span>PROBLEM THE PATTERN SOLVES</span><h4>{pattern.label}</h4><p>{pattern.problem}</p><span>IMPLEMENTATION</span><p>{pattern.implementation}</p><div className="ase-pattern-proof"><ShieldCheck size={17} /><p><strong>Observed / canonical proof</strong>{pattern.proof}</p></div><code>{pattern.artifact}</code></div><pre aria-label={`${pattern.label} Java implementation excerpt`}><code>{pattern.code}</code></pre></article>
    </section>

    <section className="ase-oo-grid" data-flow-target="oo-principles" aria-label="Object-oriented principle evidence">
      {[{ title: "Abstraction", body: "ConsumptionRule and NotificationSender expose purposeful contracts while hiding concrete evaluation and delivery details.", proof: "Two interfaces, real implementations" }, { title: "Encapsulation", body: "Alert state, actors, timestamps and resolution notes change only through guarded aggregate methods.", proof: "Illegal transitions rejected" }, { title: "Polymorphism", body: "RuleEngineService calls evaluate on every injected strategy without branching on concrete class names.", proof: "Custom test plugin executes" }, { title: "Open / Closed", body: "A new ConsumptionRule is added through injection; the orchestration method remains unchanged.", proof: "OCP assertion in JUnit" }, { title: "Single Responsibility", body: "Ingestion, rule evaluation, alert lifecycle, authorization and persistence have separate owners.", proof: "Focused packages and services" }, { title: "Interface Segregation", body: "The rule interface exposes only ruleCode and evaluate; notification exposes send rather than one broad service contract.", proof: "Small focused contracts" }].map((principle, index) => <article key={principle.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{principle.title}</h3><p>{principle.body}</p><small><CheckCircle2 size={13} />{principle.proof}</small></article>)}
    </section>
    <EvidenceRef path="backend/src/main/java/com/smartenergy/ + docs/architecture/ARCHITECTURE_GOVERNANCE.md" label="Implementation and governance artifacts" />
  </div>;
}
