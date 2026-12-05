import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { AseChapterPage } from "@/components/ase/ase-chapter-page";
import { VerificationExplorer } from "@/components/ase/verification-explorer";
import { aseChapters } from "@/content/ase";

export const metadata: Metadata = { title: "Testing, Integration and CI Evidence" };
const chapter = aseChapters[4];

export default function AseVerificationPage() {
  return <AseChapterPage chapter={chapter} eyebrow="VERIFICATION & QUALITY GATES · ASE-10 / 11 / 13 / 14" lede="Testing is not a count displayed on a slide. It is a set of failure hypotheses, concrete inputs, expected outcomes and observed execution. This chapter separates focused unit checks, real integration evidence and work that remains unverified.">
    <VerificationExplorer />
    <section className="ase-chapter-takeaway"><CheckCircle2 size={23} /><div><span>ORAL DEFENSE</span><h2>Why test 18.0000 exactly?</h2><p>Because the business rule says strictly exceeds, not greater-than-or-equal. Testing just below, exactly at and just above detects an incorrect boundary operator. The negative partition is separate: invalid energy must be rejected rather than treated as a non-triggered valid reading.</p></div></section>
  </AseChapterPage>;
}
