import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { AseChapterPage } from "@/components/ase/ase-chapter-page";
import { AlertStateLab, AuthorizationLab, IngestionDecisionLab, SecurityBoundaries } from "@/components/ase/behavior-labs";
import { aseChapters } from "@/content/ase";

export const metadata: Metadata = { title: "Behavior, Alerts and Site Security" };
const chapter = aseChapters[3];

export default function AseBehaviorPage() {
  return <AseChapterPage chapter={chapter} eyebrow="DOMAIN BEHAVIOR & SECURITY · ASE-05 / 15" lede="Trustworthy behavior includes what the system refuses: duplicate state, illegal alert transitions and cross-site object access. These labs are explicitly local teaching models; their assertions are backed by the cited backend tests, not by the animation itself.">
    <IngestionDecisionLab />
    <AlertStateLab />
    <AuthorizationLab />
    <SecurityBoundaries />
    <section className="ase-chapter-takeaway"><CheckCircle2 size={23} /><div><span>ORAL DEFENSE</span><h2>Why is a database UNIQUE constraint still necessary?</h2><p>A check-then-insert alone races under concurrent requests. The service can recognize a known retry, but UNIQUE(meter_id, reading_timestamp_utc) remains the final database guard. The integration path tests that duplicate behavior rather than relying only on application logic.</p></div></section>
  </AseChapterPage>;
}
