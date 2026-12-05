import { ArrowDown, ArrowRight, Boxes, Database, GitMerge, Layers3, Radio, TableProperties } from "lucide-react";
import type { Metadata } from "next";
import { SourceIntegrationExplorer } from "@/components/dw/source-integration-explorer";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle } from "@/components/dw/dw-ui";

export const metadata: Metadata = { title: "Sources & Integration" };

const architecture = [
  { icon: Radio, title: "Source layer", detail: "Meters · gateways · SCADA · historian", label: "HETEROGENEOUS INPUTS" },
  { icon: GitMerge, title: "Integration layer", detail: "Ingestion adapters · staging · quality rules", label: "NORMALIZE & GOVERN" },
  { icon: Database, title: "Warehouse layer", detail: "Conformed dimensions · energy fact", label: "HISTORICAL OLAP STORE" },
  { icon: TableProperties, title: "Semantic layer", detail: "SQL views · ROLLUP · pivot · metadata", label: "REUSABLE ANALYTICS" },
  { icon: Boxes, title: "Presentation layer", detail: "BI decisions · authored PBIP · Windows .pbix handoff", label: "MANAGERIAL OUTPUT" },
];

export default function DwSourcesPage() {
  return (
    <>
      <DwPageIntro chapterNumber="01" eyebrow="SOURCES & INTEGRATION" title="Different sources. One governed meaning." description="The warehouse begins before the star schema: heterogeneous feeds must acquire shared identity, UTC time, kWh units, and source lineage before historical analysis can be trusted." dwIds={["DW-01", "DW-02", "DW-03", "DW-04"]} icon={Layers3} />
      <DwEvidenceStrip label="SOURCE-TO-WAREHOUSE BOUNDARY" />

      <DwSectionTitle eyebrow="DW-03 · WAREHOUSING APPROACH" title="A layered architecture, not one giant table" description="The diagram follows the lecture pattern from source systems through integration and analytical storage to business intelligence. Each layer has a testable boundary." />
      <div className="dw-architecture-flow">
        {architecture.map(({ icon: Icon, title, detail, label }, index) => (
          <div className="dw-architecture-flow__step" key={title}>
            <span>{String(index + 1).padStart(2, "0")}</span><Icon size={22} aria-hidden="true" /><small>{label}</small><h3>{title}</h3><p>{detail}</p>
            {index < architecture.length - 1 && <ArrowRight className="dw-architecture-flow__arrow" size={17} aria-hidden="true" />}
          </div>
        ))}
      </div>

      <DwSectionTitle eyebrow="DW-04 · HETEROGENEOUS INFORMATION SOURCES" title="Trace a source into the canonical contract" description="Select any source to compare its native field names with the governed identifiers used downstream. This is a mapping explorer over implemented contracts—not an invented live source feed." />
      <SourceIntegrationExplorer />
      <DwCallout title="Streaming and batch are deliberately different paths">
        <strong>Three Egyptian synthetic adapters</strong> and <strong>three real measured-archive adapters</strong> post authenticated source-shaped payloads when producers run. Archive replay preserves original observation time and is not a current utility feed. <strong>historian-csv</strong> is a deterministic synthetic batch fixture; the separate real-archive export/ETL gate reads actual operational PostgreSQL readings. Neither path pretends that a database trigger or continuously running streaming ETL exists.
      </DwCallout>

      <div className="dw-grid dw-grid--2 dw-section-spaced">
        <section>
          <DwSectionTitle eyebrow="DW-02 · OLTP" title="Operational system" description="Optimized for current transactions, validation, ownership, and alerts." />
          <div className="dw-card dw-comparison-card">
            <span className="dw-pill">op.* SCHEMA</span>
            <ul><li>Current site, meter, and equipment state</li><li>Idempotent ingestion by source + event ID</li><li>Transactional fact write before alerts/SSE</li><li>Fine-grained operational reads and controls</li></ul>
            <div className="dw-comparison-card__example"><code>INSERT telemetry_readings</code><ArrowDown size={15} /><strong>Correct current operation</strong></div>
          </div>
        </section>
        <section>
          <DwSectionTitle eyebrow="DW-02 · OLAP" title="Analytical warehouse" description="Optimized for historical aggregation, comparison, and multidimensional questions." />
          <div className="dw-card dw-comparison-card dw-comparison-card--olap">
            <span className="dw-pill dw-pill--stream">dw.* SCHEMA</span>
            <ul><li>One accepted source interval per fact</li><li>15-minute synthetic snapshot; 1m/30m/1h real archives</li><li>Six conformed analytical dimensions</li><li>Batch lineage and quarantine visibility</li><li>ROLLUP, drill-down, slice, dice, and pivot</li></ul>
            <div className="dw-comparison-card__example"><code>SUM(energy_consumed_kwh)</code><ArrowDown size={15} /><strong>Explain cost and demand</strong></div>
          </div>
        </section>
      </div>

      <DwSectionTitle eyebrow="DW-04 · SOURCE-TO-TARGET CONTRACT" title="What conformity actually means" />
      <div className="dw-table-wrap">
        <table className="dw-table"><thead><tr><th>CONCERN</th><th>BEFORE INTEGRATION</th><th>WAREHOUSE DECISION</th><th>REPOSITORY ARTIFACT</th></tr></thead><tbody>
          <tr><td><strong>Event identity</strong></td><td>event_id / id / source_reading_id</td><td>Operational events dedupe by source + event ID; historian rows preserve source ID/system and dedupe meter + UTC interval.</td><td><code>V006 · transform.py</code></td></tr>
          <tr><td><strong>Meter identity</strong></td><td>meter_id / meter / meter_code</td><td>Resolve to source_meter_id, then the conformed meter surrogate key.</td><td><code>SourcePayloadNormalizer</code></td></tr>
          <tr><td><strong>Time</strong></td><td>timestamp / ts / recorded_at</td><td>Parse and store explicit UTC; derive date_key and time_key.</td><td><code>parse_timestamp()</code></td></tr>
          <tr><td><strong>Energy and power</strong></td><td>energy_kwh / kwh / consumption; power_w / w; energy-only archives</td><td>kWh per source interval; measured/derived watts retained when available; unmeasured channels stay null.</td><td><code>V008 · INTEGRATION_CONTRACTS.md</code></td></tr>
          <tr><td><strong>Rejected input</strong></td><td>Different source-specific errors</td><td>Named rejection code + original payload + batch + audited timestamp.</td><td><code>dw.quarantine</code></td></tr>
        </tbody></table>
      </div>
      <DwChapterNavigation slug="sources" />
    </>
  );
}
