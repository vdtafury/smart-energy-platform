import { Ban, CheckCheck, FileWarning, Fingerprint, Gauge, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { QualityRuleExplorer } from "@/components/dw/quality-rule-explorer";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle, DwSqlBlock } from "@/components/dw/dw-ui";
import { dwEvidenceMeta } from "@/content/dw-evidence";

export const metadata: Metadata = { title: "Data Quality & Quarantine" };

export default function DwQualityPage() {
  return (
    <>
      <DwPageIntro chapterNumber="03" eyebrow="DATA QUALITY & QUARANTINE" title="Bad data gets a reason—not a silent disappearance." description="A trustworthy warehouse must account for every source row. Quality rules decide whether a record becomes a fact or enters quarantine with its raw payload, batch lineage, and actionable rejection code." dwIds={["DW-05", "DW-06", "DW-11"]} icon={ShieldCheck} />
      <DwEvidenceStrip label="ZERO SILENT DROPS · VERIFIED" />

      <div className="dw-quality-equation" aria-label="Source row reconciliation">
        <div><span>SOURCE ROWS</span><strong>10,605</strong><small>Deterministic CSV input</small></div><b>=</b>
        <div><span>ACCEPTED FACTS</span><strong>10,560</strong><small>99.58% quality pass</small></div><b>+</b>
        <div><span>QUARANTINED</span><strong>45</strong><small>Four named reasons</small></div><b>+</b>
        <div><span>SILENT DROPS</span><strong>0</strong><small>Required invariant</small></div>
      </div>

      <DwSectionTitle eyebrow="DW-06 · EXECUTED QUALITY RULES" title="Inspect the rejection evidence" description="Select a rule to see its predicate, source case, loading decision, and repair path. Counts come from dw.quarantine after the same batch was loaded twice." />
      <QualityRuleExplorer />

      <div className="dw-grid dw-grid--2 dw-section-spaced">
        <DwSqlBlock label="RECONCILIATION PREDICATE">{`source_record_count = 10,605
fact_count           = 10,560
quarantine_count     =     45

count_diff = 10,605 - 10,560 - 45 = 0
kwh_diff   = source_valid_kwh - target_kwh = 0.0000`}</DwSqlBlock>
        <div className="dw-card dw-quality-verdict">
          <Gauge size={24} />
          <span>RECONCILIATION VERDICT</span>
          <h3>{dwEvidenceMeta.reconciliationStatus}</h3>
          <p>The books balance mathematically. The status remains <strong>REVIEW_NEEDED</strong> because 45 rows require quality review; zero difference does not mean zero rejects.</p>
          <div><CheckCheck size={16} /><span>CountDiff = 0</span><CheckCheck size={16} /><span>KwhDiff = 0</span></div>
        </div>
      </div>

      <DwSectionTitle eyebrow="DW-05 · QUALITY GATE ORDER" title="Validation happens before analytical insertion" />
      <div className="dw-quality-gates">
        {[
          { icon: FileWarning, title: "Schema & required fields", text: "Required identity, timestamp, and measures must exist and parse." },
          { icon: Ban, title: "Domain validity", text: "Negative energy is rejected. Numeric values remain decimal-exact." },
          { icon: Fingerprint, title: "Entity & uniqueness", text: "Known business relationships and source natural keys are enforced." },
          { icon: ShieldCheck, title: "Atomic outcome", text: "Accepted facts and audited rejects commit together; failure rolls back the load." },
        ].map(({ icon: Icon, title, text }, index) => <div key={title}><span>{index + 1}</span><Icon size={20} /><h3>{title}</h3><p>{text}</p></div>)}
      </div>
      <DwCallout title="What was tested beyond Python transformations" tone="success">
        Real PostgreSQL 16.11 loaded the batch twice. The second run still produced exactly <strong>10,560 facts, 10,560 staging rows, 45 quarantine rows, and one reconciliation run</strong>. The five Python transform tests and this database test protect different layers; neither is presented as a substitute for the other.
      </DwCallout>
      <DwChapterNavigation slug="quality" />
    </>
  );
}
