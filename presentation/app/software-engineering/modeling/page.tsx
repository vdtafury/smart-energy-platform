import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { AseChapterPage } from "@/components/ase/ase-chapter-page";
import { DfdExplorer, SequenceExplorer, UmlExplorer } from "@/components/ase/modeling-labs";
import { aseChapters } from "@/content/ase";

export const metadata: Metadata = { title: "DFD and UML System Models" };
const chapter = aseChapters[1];

export default function AseModelingPage() {
  return <AseChapterPage chapter={chapter} eyebrow="SYSTEM MODELING · ASE-05 / 06 / 07" lede="A DFD explains how data moves, a class diagram explains who owns behavior, and a sequence diagram explains when collaborators interact. Together they make the implementation reviewable before a single method is defended in isolation.">
    <DfdExplorer />
    <UmlExplorer />
    <SequenceExplorer />
    <section className="ase-chapter-takeaway"><CheckCircle2 size={23} /><div><span>ORAL DEFENSE</span><h2>What does DFD balancing catch?</h2><p>A missing or renamed external interface during decomposition. Here all three inputs and all three outputs survive from Context to Level‑0; internal processes and stores may add detail, but they cannot silently change the system boundary.</p></div></section>
  </AseChapterPage>;
}
