"use client";

import { CheckCircle2, CircleAlert, FileSearch, Search, ShieldQuestion } from "lucide-react";
import { useMemo, useState } from "react";
import { aseRequirements, requirementTypes, type AseRequirement, type RequirementType } from "@/content/ase";

const statusLabel = { VERIFIED: "EXECUTED EVIDENCE", IMPLEMENTED: "IMPLEMENTED", OPEN: "OPEN / UNVERIFIED" } as const;

export function EvidenceRef({ path, label = "Canonical artifact" }: { path: string; label?: string }) {
  return <div className="ase-evidence-ref"><span>{label}</span><code>{path}</code><a href="https://github.com/vdtafury/smart-energy-platform" target="_blank" rel="noreferrer">Open repository ↗</a></div>;
}

function RequirementCard({ requirement, selected, onSelect }: { requirement: AseRequirement; selected: boolean; onSelect: () => void }) {
  return <button type="button" className={`ase-requirement-card${selected ? " is-active" : ""}`} onClick={onSelect} aria-pressed={selected}>
    <span><code>{requirement.id}</code><i className={`is-${requirement.status.toLowerCase()}`}>{statusLabel[requirement.status]}</i></span>
    <strong>{requirement.title}</strong>
    <p>{requirement.statement}</p>
    <small>{requirement.type} · inspect acceptance →</small>
  </button>;
}

export function RequirementsExplorer() {
  const [type, setType] = useState<RequirementType | "ALL">("ALL");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("FR-003");
  const filtered = useMemo(() => aseRequirements.filter((requirement) => {
    const matchesType = type === "ALL" || requirement.type === type;
    const haystack = `${requirement.id} ${requirement.title} ${requirement.statement}`.toLowerCase();
    return matchesType && haystack.includes(query.trim().toLowerCase());
  }), [query, type]);
  const selected = aseRequirements.find((requirement) => requirement.id === selectedId) ?? aseRequirements[0];
  const verified = aseRequirements.filter((requirement) => requirement.status === "VERIFIED").length;

  function chooseType(next: RequirementType | "ALL") {
    setType(next);
    const first = aseRequirements.find((requirement) => (next === "ALL" || requirement.type === next) && `${requirement.id} ${requirement.title} ${requirement.statement}`.toLowerCase().includes(query.trim().toLowerCase()));
    if (first) setSelectedId(first.id);
  }

  return <div className="ase-requirements-explorer">
    <div className="ase-type-grid" data-flow-target="requirement-types" aria-label="Requirement classifications">
      {requirementTypes.map((item) => <button key={item.id} type="button" className={type === item.id ? "is-active" : ""} onClick={() => chooseType(item.id)} aria-pressed={type === item.id}>
        <span>{item.id}</span><strong>{item.label}</strong><p>{item.question}</p><small>{aseRequirements.filter((requirement) => requirement.type === item.id).length} requirements</small>
      </button>)}
    </div>

    <section className="ase-catalogue" data-flow-target="requirement-catalogue" aria-labelledby="requirements-catalogue-title">
      <div className="ase-lab-heading"><div><span>REQUIREMENTS CATALOGUE</span><h3 id="requirements-catalogue-title">Filter without losing the stable ID.</h3></div><div className="ase-catalogue__count"><strong>{filtered.length}</strong><span>of {aseRequirements.length} shown</span></div></div>
      <div className="ase-catalogue__toolbar">
        <button type="button" className={type === "ALL" ? "is-active" : ""} onClick={() => chooseType("ALL")} aria-pressed={type === "ALL"}>All types</button>
        {requirementTypes.map((item) => <button key={item.id} type="button" className={type === item.id ? "is-active" : ""} onClick={() => chooseType(item.id)} aria-pressed={type === item.id}>{item.id}</button>)}
        <label className="ase-search"><Search size={15} aria-hidden="true" /><span className="sr-only">Search requirements</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ID, behavior, quality…" /></label>
      </div>
      <div className="ase-requirement-grid" aria-live="polite">
        {filtered.map((requirement) => <RequirementCard key={requirement.id} requirement={requirement} selected={selected.id === requirement.id} onSelect={() => setSelectedId(requirement.id)} />)}
        {filtered.length === 0 && <div className="ase-empty"><FileSearch size={24} /><strong>No requirement matches this filter.</strong><button type="button" onClick={() => { setQuery(""); chooseType("ALL"); }}>Clear filters</button></div>}
      </div>
    </section>

    <section className="ase-requirement-detail" data-flow-target="requirement-detail" aria-labelledby="selected-requirement-title">
      <div className="ase-requirement-detail__status"><span className={`ase-status is-${selected.status.toLowerCase()}`}>{selected.status === "VERIFIED" ? <CheckCircle2 size={15} /> : selected.status === "OPEN" ? <CircleAlert size={15} /> : <ShieldQuestion size={15} />}{statusLabel[selected.status]}</span><code>{selected.type} / {selected.id}</code></div>
      <h3 id="selected-requirement-title">{selected.title}</h3>
      <p className="ase-requirement-detail__statement">{selected.statement}</p>
      <div className="ase-acceptance"><span>OBSERVABLE ACCEPTANCE</span><p>{selected.acceptance}</p></div>
      <dl><div><dt>Implementation artifact</dt><dd>{selected.artifact}</dd></div><div><dt>Verification scope</dt><dd>{selected.verification}</dd></div></dl>
    </section>

    <aside className="ase-baseline-note" data-flow-target="requirements-baseline">
      <CircleAlert size={22} /><div><span>BASELINE DISCIPLINE · {verified}/{aseRequirements.length} WITH EXECUTED EVIDENCE</span><h3>Working software does not silently ratify a draft SRS.</h3><p>The requirements baseline remains draft scoped pending owner and stakeholder approval. “Implemented” identifies existing code; “Executed evidence” identifies an observed check. Neither status invents stakeholder sign-off. NFR-001 remains open because its concurrency condition and measured performance evidence are absent.</p></div>
    </aside>
  </div>;
}
