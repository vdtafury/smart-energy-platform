import { Database, GitBranch, Scale, Star } from "lucide-react";
import type { Metadata } from "next";
import { StarSchemaExplorer } from "@/components/dw/star-schema-explorer";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle, DwSqlBlock } from "@/components/dw/dw-ui";
import { dwDimensionCounts } from "@/content/dw-evidence";

export const metadata: Metadata = { title: "Star Schema & Dimensional Model" };

export default function DwModelPage() {
  return (
    <>
      <DwPageIntro chapterNumber="05" eyebrow="GRAIN & DIMENSIONAL MODEL" title="Declare the grain before drawing the star." description="Every numeric value must answer the same question at the same level of detail. One fact represents one accepted smart-meter source interval—never a site-day total mixed with a meter reading. The executed analytical snapshot uses 15-minute synthetic intervals; real archives declare 1-minute, 30-minute, or hourly grain." dwIds={["DW-07", "DW-08", "DW-10"]} icon={Star} />
      <DwEvidenceStrip label="SIX CONFORMED DIMENSIONS · POPULATED" />

      <div className="dw-grain-statement">
        <Scale size={26} />
        <div><span>FACT GRAIN · DECLARED BEFORE KEYS AND MEASURES</span><h2>One accepted smart-meter reading<br />for one declared source interval.</h2></div>
        <dl><div><dt>BUSINESS UNIQUENESS</dt><dd>meter + UTC interval; unique source_reading_id</dd></div><div><dt>TIME RESOLUTION</dt><dd>15m synthetic snapshot · 1m/30m/1h real archives · UTC</dd></div><div><dt>ENERGY UNIT</dt><dd>kWh per interval</dd></div></dl>
      </div>

      <DwSectionTitle eyebrow="DW-07 · STAR SCHEMA" title="Six dimensions around one energy fact" description="The lines are foreign-key relationships; the numeric labels are executed PostgreSQL row counts for this snapshot. Select any dimension to inspect how it was conformed." />
      <StarSchemaExplorer />

      <DwSectionTitle eyebrow="DW-07 · FACT DESIGN" title="Keys, degenerate lineage, and additive measures" />
      <div className="dw-table-wrap"><table className="dw-table"><thead><tr><th>FACT COLUMN</th><th>ROLE</th><th>DERIVATION / CONSTRAINT</th><th>OLAP USE</th></tr></thead><tbody>
        <tr><td><code>date_key, time_key</code></td><td>Conformed time FKs</td><td>UTC timestamp → YYYYMMDD / HHMM</td><td>Day, hour, period, peak-load drill-down</td></tr>
        <tr><td><code>site_key, equipment_key, meter_key</code></td><td>Business FKs</td><td>Operational master IDs → surrogate keys</td><td>Region/site/asset/meter aggregation</td></tr>
        <tr><td><code>tariff_key</code></td><td>Effective tariff FK</td><td>UTC hour → PEAK / OFF_PEAK</td><td>Peak-cost slice and rate comparison</td></tr>
        <tr><td><code>energy_consumed_kwh</code></td><td>Additive numeric measure</td><td>Non-negative decimal · NUMERIC(18,4)</td><td>SUM across all dimensions</td></tr>
        <tr><td><code>power_w, demand_kw</code></td><td>Semi/non-additive measures</td><td>demand_kw = power_w / 1000</td><td>MAX / AVG; not blindly summed as energy</td></tr>
        <tr><td><code>cost_amount_egp</code></td><td>Additive numeric measure</td><td>energy_kwh × effective rate</td><td>Cost by site, asset, time, and tariff</td></tr>
        <tr><td><code>source_reading_id, batch_id</code></td><td>Lineage / replay identity</td><td>Unique historian ID + batch; source_system remains in staging/quarantine</td><td>Audit, reconciliation, idempotent load</td></tr>
      </tbody></table></div>

      <div className="dw-grid dw-grid--2 dw-section-spaced">
        <section>
          <DwSectionTitle eyebrow="DW-08 · DESIGN TRADE-OFF" title="Why a star, not a snowflake?" />
          <div className="dw-card dw-design-choice"><GitBranch size={24} /><h3>Denormalize for this focused energy mart.</h3><p>Site keeps region/city attributes, equipment keeps its type and site relationship, and meter keeps its unit/type. This avoids extra joins for the dominant managerial queries.</p><ul><li><strong>Chosen:</strong> fewer joins and a clear semantic model.</li><li><strong>Accepted cost:</strong> repeated descriptive attributes.</li><li><strong>Not claimed:</strong> a second snowflake schema or SCD implementation.</li></ul></div>
        </section>
        <section>
          <DwSectionTitle eyebrow="DW-10 · ACCESS PATHS" title="Indexes match the query pack" />
          <DwSqlBlock label="V002 · ANALYTICAL INDEXES">{`CREATE INDEX ix_dw_fact_date_site
  ON dw.fact_energy_consumption(date_key, site_key)
  INCLUDE (energy_consumed_kwh, cost_amount_egp, power_w);
CREATE INDEX ix_dw_fact_site_equipment
  ON dw.fact_energy_consumption(site_key, equipment_key);
CREATE INDEX ix_dw_fact_tariff
  ON dw.fact_energy_consumption(tariff_key);
-- source_reading_id is UNIQUE; meter_key/date_key/time_key
-- has a separate named uniqueness constraint.`}</DwSqlBlock>
        </section>
      </div>

      <DwSectionTitle eyebrow="POPULATED DIMENSION EVIDENCE" title="Actual dimension cardinality" />
      <div className="dw-dimension-counts">{dwDimensionCounts.map(({ table, rows }) => <div key={table}><Database size={15} /><code>{table}</code><strong>{rows}</strong><span>ROWS</span></div>)}</div>
      <DwCallout title="A star schema does not replace operational normalization">
        The <code>op.*</code> schema still handles transactional relationships and current operations. The analytical dimensions intentionally flatten selected attributes for stable, comprehensible OLAP. This separation is the OLTP/OLAP lecture concept applied to the same business domain.
      </DwCallout>
      <DwChapterNavigation slug="model" />
    </>
  );
}
