import { BookCheck, BookOpenCheck, FileSearch, GraduationCap, ShieldQuestion } from "lucide-react";
import type { Metadata } from "next";
import { LectureEvidenceExplorer } from "@/components/dw/lecture-evidence-explorer";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle } from "@/components/dw/dw-ui";
import { dwDefenseQuestions } from "@/content/data-warehouse";

export const metadata: Metadata = { title: "Lecture & Evidence Map" };

export default function DwLecturesPage() {
  return (
    <>
      <DwPageIntro chapterNumber="08" eyebrow="LECTURE & EVIDENCE MAP" title="Defend the concept with an artifact—and the artifact with a result." description="This is the presentation index for the independent DW track. It connects verified lecture/assignment references to Smart Energy decisions, repository implementations, and executed proof without elevating optional topics into completed requirements." dwIds={["DW-01", "DW-13"]} icon={BookOpenCheck} />
      <DwEvidenceStrip label="TRACEABLE CONCEPT → CODE → RESULT" />

      <div className="dw-citation-register">
        <div><BookCheck size={22} /><span>PRIMARY COURSE OVERVIEW</span><h3>Lecture#0-Data Warehouse-Introduction.pdf</h3><p>Objectives, major areas, weekly topics, suggested practical project chain; page 12 assessment and page 13 Power BI recommendation visually verified.</p><code>docs/analysis/DATA_WAREHOUSE_REQUIREMENTS.md</code></div>
        <div><FileSearch size={22} /><span>PRIMARY INTEGRATION LECTURE</span><h3>Lecture#1-DWIntroduction.pdf</h3><p>Heterogeneous information sources, unified access, query-driven integration, warehousing approach and advantages. Only the verified readable scope is cited.</p><code>DW-01–DW-04 · source mapping</code></div>
        <div><GraduationCap size={22} /><span>VISUALLY VERIFIED ASSIGNMENTS</span><h3>Assignment 1 & Assignment 2</h3><p>Assignment 2 tasks 1–7 and its 100-mark rubric are recorded with exact pages in the visual addendum. ABC Retail remains the example domain; Smart Energy substitution still needs instructor confirmation.</p><code>docs/analysis/VISUAL_VERIFICATION_ADDENDUM.md</code></div>
      </div>
      <DwCallout title="Citation correction preserved" tone="warning">
        An older discovery register marks the two DW assignment PDFs unreadable. The later <strong>Visual Verification Addendum</strong> records their page-by-page visual inspection and supersedes that limitation. This presentation cites the verified addendum rather than repeating the obsolete “unknown rubric” claim.
      </DwCallout>

      <DwSectionTitle eyebrow="DW-01 → DW-13 · SEARCHABLE MAP" title="Lecture concept, application, artifact, evidence" description="Search the matrix or filter by evidence status. VERIFIED means execution was observed; IMPLEMENTED means the design/code exists without an extra measured claim; OPTIONAL means no implementation is claimed." />
      <LectureEvidenceExplorer />

      <DwSectionTitle eyebrow="ASSIGNMENT 2 · VERIFIED PRACTICAL TASKS" title="Where the seven practical tasks appear" description="The assignment’s ABC Retail case is not silently rewritten into a professor-approved Smart Energy brief. This mapping shows the equivalent implemented evidence while preserving that open academic confirmation." />
      <div className="dw-table-wrap"><table className="dw-table"><thead><tr><th>TASK / MARKS</th><th>VERIFIED ASSIGNMENT EXPECTATION</th><th>SMART ENERGY EVIDENCE</th><th>STATUS</th></tr></thead><tbody>
        <tr><td><strong>1 · Sources</strong><br />10 marks</td><td>Sources, stored data types, integration rationale</td><td>Four-source inventory and canonical field mapping</td><td>Implemented</td></tr>
        <tr><td><strong>2 · Architecture</strong><br />10 marks</td><td>Three-tier architecture</td><td>Source → integration → warehouse → OLAP → presentation layers</td><td>Implemented</td></tr>
        <tr><td><strong>3 · Star schema</strong><br />15 marks</td><td>Fact + dimensions</td><td>Declared grain, one fact, six populated dimensions</td><td>Verified</td></tr>
        <tr><td><strong>4 · ETL</strong><br />20 marks</td><td>Extract, clean, derive, load, workflow evidence</td><td>10K batch, 45 quarantine rows, exact replay, reconciliation</td><td>Verified</td></tr>
        <tr><td><strong>5 · SQL</strong><br />15 marks</td><td>Six business-question queries</td><td>Seven-query OLAP pack + five semantic views</td><td>Verified</td></tr>
        <tr><td><strong>6 · OLAP</strong><br />10 marks</td><td>Roll-up, drill-down, slice, dice</td><td>Executed SQL result explorer plus pivot</td><td>Verified</td></tr>
        <tr><td><strong>7 · Power BI</strong><br />15 marks</td><td>Interactive dashboard and trends</td><td>Editable PBIP/PBIR/TMDL project + SQL acceptance gate; Desktop refresh/.pbix unverified</td><td>Authored / unverified</td></tr>
      </tbody></table></div>

      <section id="oral-defense" className="dw-oral-defense">
        <DwSectionTitle eyebrow="ORAL DEFENSE CHECKLIST" title="Answer five questions for every concept" description="Use this sequence to avoid both extremes: reciting theory without implementation, or showing screens without explaining the warehouse concept." />
        <div className="dw-oral-defense__questions">{dwDefenseQuestions.map((item, index) => <details key={item.question} open={index === 0}><summary><span>0{index + 1}</span><strong>{item.question}</strong><ShieldQuestion size={18} /></summary><p>{item.answer}</p></details>)}</div>
      </section>
      <DwCallout title="Scope still open" tone="warning">
        Public Render/PostgreSQL deployment remains pending; Power BI Desktop refresh, .pbix, screenshots, and Service evidence remain unverified despite the authored PBIP; SCD Type 2, predictive analysis, and the snowflake bonus are not implemented. None of these gaps is hidden behind a “verified” badge. The functional operational platform and ASE presentation remain separate destinations.
      </DwCallout>
      <DwChapterNavigation slug="lectures" />
    </>
  );
}
