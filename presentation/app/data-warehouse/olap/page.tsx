import { Box, ChartNoAxesCombined, Cuboid, MoveDown, MoveUp, Scissors } from "lucide-react";
import type { Metadata } from "next";
import { OlapStudio } from "@/components/dw/olap-studio";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle } from "@/components/dw/dw-ui";

export const metadata: Metadata = { title: "OLAP Studio" };

export default function DwOlapPage() {
  return (
    <>
      <DwPageIntro chapterNumber="06" eyebrow="MULTIDIMENSIONAL ANALYSIS" title="Change the question, not the grain." description="OLAP operations navigate the same accepted 15-minute facts through different dimensional paths. Every table below is derived from an executed PostgreSQL result set; filtering and export happen locally on that verified snapshot." dwIds={["DW-09", "DW-10"]} icon={Cuboid} />
      <DwEvidenceStrip label="ROLLUP · DRILL-DOWN · SLICE · DICE · PIVOT" />

      <DwSectionTitle eyebrow="DW-09 · OLAP STUDIO" title="Explore five operations on real SQL output" description="Choose an operation, narrow its visible result, inspect the defining SQL, or export the exact rows currently shown. Reset restores the full roll-up result." />
      <OlapStudio />
      <DwCallout title="What the interactive layer does—and does not do">
        This studio does not claim to execute new browser SQL against a live public warehouse. It filters a small, traceable snapshot returned by PostgreSQL 16.11. The complete executable statements remain in <code>data-platform/analytics/olap_queries.sql</code>, and CI runs the real database integration gate.
      </DwCallout>

      <DwSectionTitle eyebrow="DW-09 · ORAL DEFINITIONS" title="Five operations, five distinct questions" />
      <div className="dw-olap-definitions">
        <div><MoveUp size={21} /><span>ROLL-UP</span><h3>Can we move from asset detail to region?</h3><p>PostgreSQL <code>ROLLUP(region, site, equipment_type)</code> produced 15 rows, including equipment leaves, subtotals, and the 66,107.81 kWh grand total.</p></div>
        <div><MoveDown size={21} /><span>DRILL-DOWN</span><h3>Which hour explains the month?</h3><p>Date and time dimensions expose month → day range → day period → hour. The snapshot shows 24 hourly aggregates across all 11 days.</p></div>
        <div><Scissors size={21} /><span>SLICE</span><h3>What if tariff is fixed to PEAK?</h3><p>One predicate fixes a dimension. The executed peak slice exposes each site/equipment contributor to 103,944.29 EGP of peak-tariff cost.</p></div>
        <div><Box size={21} /><span>DICE</span><h3>What lies inside a multi-filter sub-cube?</h3><p>Two cities × two equipment types × two day periods form a six-row result. Multiple dimensional predicates define the sub-cube.</p></div>
        <div><ChartNoAxesCombined size={21} /><span>PIVOT</span><h3>How do sites compare across day periods?</h3><p>The semantic view rotates day periods into Night, Morning, Afternoon, and Evening columns while retaining totals and cost.</p></div>
      </div>

      <DwSectionTitle eyebrow="DW-10 · SEMANTIC VIEWS" title="Reusable SQL contracts behind the studio" />
      <div className="dw-table-wrap"><table className="dw-table"><thead><tr><th>VIEW / QUERY</th><th>ANALYTICAL CONTRACT</th><th>VERIFIED USE</th></tr></thead><tbody>
        <tr><td><code>dw.vw_energy_kpi_summary</code></td><td>Total valid intervals, energy, demand, average, and cost</td><td>Overall management KPI</td></tr>
        <tr><td><code>dw.vw_hourly_load_profile</code></td><td>Hour × day period × tariff × load/cost</td><td>Drill-down and load shape</td></tr>
        <tr><td><code>dw.vw_site_period_pivot</code></td><td>Site rows × four day-period measures</td><td>Site comparison pivot</td></tr>
        <tr><td><code>dw.vw_consumption_by_equipment</code></td><td>Asset energy, peak demand, and cost</td><td>Equipment hotspot ranking</td></tr>
        <tr><td><code>dw.vw_etl_governance_status</code></td><td>Counts, kWh balance, status, and quality pass rate</td><td>Load governance</td></tr>
        <tr><td><code>GROUP BY ROLLUP / GROUPING SETS</code></td><td>Multi-level totals and multiple perspectives</td><td>15-row roll-up; grouping-set query pack</td></tr>
      </tbody></table></div>
      <DwCallout title="No synthetic chart values hidden behind the SQL label" tone="success">
        The 15 roll-up rows sum back to <strong>66,107.81 kWh and 167,075.49 EGP</strong>. The site pivot contains the same totals by Cairo, Alexandria, and Giza. UI formatting rounds only for display; CSV export retains the underlying snapshot values.
      </DwCallout>
      <DwChapterNavigation slug="olap" />
    </>
  );
}
