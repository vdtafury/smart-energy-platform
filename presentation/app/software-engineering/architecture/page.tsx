import type { Metadata } from "next";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { AseChapterPage } from "@/components/ase/ase-chapter-page";
import { ArchitectureExplorer } from "@/components/ase/architecture-explorer";
import { aseChapters } from "@/content/ase";

export const metadata: Metadata = { title: "Architecture and Design Patterns" };
const chapter = aseChapters[2];

export default function AseArchitecturePage() {
  return <AseChapterPage chapter={chapter} eyebrow="ARCHITECTURE & OO DESIGN · ASE-08 / 09 / 16" lede="The architecture is intentionally a modular operational monolith with a separate analytical process—not a collection of fashionable services. Each boundary exists to protect a concrete responsibility and each pattern isolates a concrete variation.">
    <ArchitectureExplorer />
    <section className="ase-decision-section" aria-labelledby="architecture-decision-title"><div><span>ARCHITECTURAL DECISION</span><h2 id="architecture-decision-title">Why not microservices?</h2><p>The academic scope benefits more from visible domain boundaries, transactions and executable integration than from network and deployment complexity.</p></div><div>{[{ title: "Chosen", text: "Spring Boot modular monolith for op.*, Python ETL for dw.*, one Next.js host with three independent route hierarchies.", icon: CheckCircle2 }, { title: "Trade-off", text: "One operational deployment unit requires disciplined package ownership; course routes require explicit content-integrity tests.", icon: CircleAlert }, { title: "Rejected over-engineering", text: "Kubernetes, Kafka and service fragmentation have no approved requirement or ADR and would obscure the assessed concepts.", icon: CircleAlert }].map((item) => <article key={item.title}><item.icon size={18} /><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></section>
    <section className="ase-chapter-takeaway"><CheckCircle2 size={23} /><div><span>ORAL DEFENSE</span><h2>Where is Open/Closed demonstrated?</h2><p>RuleEngineService receives a list of ConsumptionRule strategies. A test supplies a custom strategy and the unchanged engine evaluates it. Extension comes from a new implementation and injection—not another conditional in the orchestrator.</p></div></section>
  </AseChapterPage>;
}
