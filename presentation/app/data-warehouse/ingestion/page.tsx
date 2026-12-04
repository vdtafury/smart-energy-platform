import { Archive, ArrowRight, Clock3, FileInput, KeyRound, Network, Scale, ShieldCheck, Workflow } from "lucide-react";
import type { Metadata } from "next";
import { IngestionPathLab } from "@/components/dw/ingestion-path-lab";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle } from "@/components/dw/dw-ui";

export const metadata: Metadata = { title: "Ingestion & Normalization" };

export default function DwIngestionPage() {
  return (
    <>
      <DwPageIntro chapterNumber="02" eyebrow="INGESTION & NORMALIZATION" title="Preserve the source. Standardize the evidence." description="Normalization is more than renaming JSON fields. It defines identity, time, units, source ownership, and the point at which an operational event becomes eligible for analytical processing." dwIds={["DW-03", "DW-04", "DW-05"]} icon={Workflow} />
      <DwEvidenceStrip label="BATCH INGESTION · REAL DATABASE LOAD" />

      <DwSectionTitle eyebrow="DW-03 · TWO INTENTIONAL PATHS" title="Stream for operation. Batch for historical depth." description="Switch paths to inspect the boundary. Both normalize to the same meaning, but they commit to different stores and have different delivery semantics." />
      <IngestionPathLab />
      <DwCallout title="Boundary that matters in the oral defense" tone="warning">
        A green live-workspace indicator proves the operational API path only. The DW evidence on these pages comes from an executed static batch snapshot. There is no claim of a continuous streaming ETL into <code>dw.fact_energy_consumption</code>.
      </DwCallout>

      <DwSectionTitle eyebrow="DW-04 · CANONICAL CONTRACT" title="Six decisions every source must agree on" />
      <div className="dw-grid dw-grid--3">
        {[
          { icon: KeyRound, title: "Source + natural identity", text: "source_system plus source_reading_id/event_id preserves lineage and makes replay/duplicate behavior testable." },
          { icon: Network, title: "Business relationships", text: "site_id → equipment_id → meter_id is resolved from master data instead of trusting arbitrary payload names." },
          { icon: Clock3, title: "UTC interval time", text: "Source timestamps are parsed explicitly, then used to derive conformed date and minute-resolution time keys for each declared source interval." },
          { icon: Scale, title: "Stable units", text: "Energy remains kWh for the interval; power remains W; analytical demand_kW is power_w / 1000." },
          { icon: ShieldCheck, title: "Quality before facts", text: "Negative, invalid, unknown, and duplicate rows receive named quarantine outcomes before fact insertion." },
          { icon: Archive, title: "Batch lineage", text: "Every staging, fact, quarantine, watermark, and reconciliation outcome can be traced to its batch ID." },
        ].map(({ icon: Icon, title, text }, index) => <div className="dw-card" key={title}><div className="dw-card__top"><span className="dw-card__number">0{index + 1}</span><Icon size={19} /></div><h3>{title}</h3><p>{text}</p></div>)}
      </div>

      <DwSectionTitle eyebrow="DW-05 · NORMALIZATION → STAGING" title="The source row is not discarded after transformation" description="The governed staging structure retains the original and canonical values needed to audit a load. Quarantine retains the raw payload for rejected rows." />
      <div className="dw-ingestion-contract">
        {[
          { icon: FileInput, step: "01", title: "Raw evidence", body: "Original CSV row / source JSON remains attributable to its source and batch." },
          { icon: Workflow, step: "02", title: "Canonical reading", body: "UTC timestamp, numeric measures, business IDs, source ID, and batch ID." },
          { icon: ArrowRight, step: "03", title: "Accepted or rejected", body: "Accepted rows enter staging and the fact path. Rejected rows enter quarantine—never nowhere." },
        ].map(({ icon: Icon, step, title, body }) => <div key={step}><span>{step}</span><Icon size={21} /><h3>{title}</h3><p>{body}</p></div>)}
      </div>
      <div className="dw-table-wrap dw-section-spaced">
        <table className="dw-table"><thead><tr><th>LOAD OBJECT</th><th>ROLE</th><th>EXECUTED RESULT</th><th>WHY IT EXISTS</th></tr></thead><tbody>
          <tr><td><code>dw.stg_energy_readings</code></td><td>Accepted canonical batch rows</td><td>10,560 after replay</td><td>Auditable hand-off between transformation and conformed fact loading.</td></tr>
          <tr><td><code>dw.quarantine</code></td><td>Rejected source rows + reason</td><td>45 after replay</td><td>No silent loss; repair and governed replay remain possible.</td></tr>
          <tr><td><code>dw.fact_energy_consumption</code></td><td>Conformed analytical history</td><td>10,560 after replay</td><td>Stable grain and surrogate relationships for OLAP.</td></tr>
          <tr><td><code>dw.etl_watermarks</code></td><td>Committed high-water checkpoint</td><td>2026-11-30 23:45 UTC</td><td>Bound the next incremental extraction without advancing on a failed load.</td></tr>
        </tbody></table>
      </div>
      <DwChapterNavigation slug="ingestion" />
    </>
  );
}
