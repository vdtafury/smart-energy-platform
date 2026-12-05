import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { AseChapterPage } from "@/components/ase/ase-chapter-page";
import { RequirementsExplorer } from "@/components/ase/requirements-explorer";
import { aseChapters } from "@/content/ase";

export const metadata: Metadata = { title: "Requirements Engineering" };
const chapter = aseChapters[0];

export default function AseRequirementsPage() {
  return <AseChapterPage chapter={chapter} eyebrow="REQUIREMENTS ENGINEERING · ASE-02 / 03 / 04" lede="A useful requirement identifies a stakeholder need, a system response and a way to know whether that response is acceptable. This chapter keeps those concerns separate—and keeps draft approval separate from implementation evidence.">
    <section className="ase-trace-example" aria-labelledby="requirements-trace-title"><div><span>ONE TRACE · NO LEAP FROM IDEA TO CODE</span><h2 id="requirements-trace-title">From duplicate retries to a regression test.</h2><p>Each link narrows the question without changing its meaning.</p></div><ol>{[{ id: "BR-001", text: "Preserve trustworthy operations and history" }, { id: "SR-002", text: "Operator sees authorized, non-duplicated current state" }, { id: "FR-003", text: "Exact retry cannot create two readings" }, { id: "TEST", text: "Sequential + concurrent duplicate assertions" }].map((item, index) => <li key={item.id}><span>{item.id}</span><p>{item.text}</p>{index < 3 && <ArrowRight size={16} />}</li>)}</ol></section>
    <RequirementsExplorer />
    <section className="ase-chapter-takeaway"><CheckCircle2 size={23} /><div><span>ORAL DEFENSE</span><h2>Why is “the system shall be fast” not enough?</h2><p>Because it has no workload, percentile, threshold or measurement method. Even the more specific draft NFR-001 remains open until its concurrency condition is approved and p95 latency is actually measured.</p></div></section>
  </AseChapterPage>;
}
