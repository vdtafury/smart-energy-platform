import { BarChart3, CheckCircle2, FileChartColumn, MonitorUp, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/dw/analytics-dashboard";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle } from "@/components/dw/dw-ui";

export const metadata: Metadata = { title: "BI & Managerial Decisions" };

export default function DwAnalyticsPage() {
  return (
    <>
      <DwPageIntro chapterNumber="07" eyebrow="BUSINESS INTELLIGENCE & DECISIONS" title="Turn the star schema into a facility decision." description="Management does not need another technical counter. It needs to know where energy goes, when tariff exposure rises, which assets dominate, and whether the underlying data can be trusted." dwIds={["DW-10", "DW-12"]} icon={BarChart3} />
      <DwEvidenceStrip label="SQL-BACKED MANAGEMENT SNAPSHOT" />

      <DwSectionTitle eyebrow="DW-12 · MANAGERIAL DASHBOARD" title="Explore the executed analytical views" description="Select an hour, change load/cost units, compare a site’s period mix, or export the equipment ranking. Values remain tied to the same 10,560-fact batch." />
      <AnalyticsDashboard />

      <DwSectionTitle eyebrow="DW-12 · POWER BI BOUNDARY" title="Prepared for Power BI. Not falsely labeled as Power BI." description="The SQL views and integration guide define the BI hand-off. A .pbix file, Power BI Service publication, and Power BI screenshots have not been produced or verified in this environment." />
      <div className="dw-powerbi-status">
        <div className="dw-powerbi-status__ready"><CheckCircle2 size={22} /><span>READY</span><h3>Canonical SQL views</h3><p>KPI, hourly profile, site-period pivot, equipment consumption, and ETL governance expose reusable, documented measures.</p><code>data-platform/database/migrations/V004__create_dw_analytical_views.sql</code></div>
        <div className="dw-powerbi-status__ready"><FileChartColumn size={22} /><span>READY</span><h3>Connection & measure guide</h3><p>The repository documents the PostgreSQL connection, view import choices, relationships, DAX candidates, and refresh checks.</p><code>data-platform/analytics/POWER_BI_INTEGRATION_GUIDE.md</code></div>
        <div className="dw-powerbi-status__pending"><MonitorUp size={22} /><span>PENDING</span><h3>Power BI artifact & evidence</h3><p>Requires a Windows/Power BI-capable environment and actual connection validation. The web fallback above is not a .pbix substitute.</p><code>.pbix · Service link · screenshots: not available</code></div>
      </div>
      <DwCallout title="Recommended next BI action" tone="warning">
        On a verified Power BI environment, connect to the same <code>dw.vw_*</code> views, reproduce the KPI totals above, apply site/date/equipment slicers, validate the 99.58% quality KPI, then capture the .pbix and screenshot evidence. Do not report the assignment’s Power BI component as complete before those checks.
      </DwCallout>

      <DwSectionTitle eyebrow="EVIDENCE CLASSIFICATION" title="Three honest labels for every visual" />
      <div className="dw-grid dw-grid--3">
        <div className="dw-card"><CheckCircle2 size={22} /><h3>Executed SQL snapshot</h3><p>Numbers on this page were returned by PostgreSQL from populated warehouse views. Static, reproducible, and traceable.</p></div>
        <div className="dw-card"><ShieldAlert size={22} /><h3>Synthetic measurements</h3><p>The readings were generated deterministically for engineering/academic validation. They are not physical meter or online grid feeds.</p></div>
        <div className="dw-card"><MonitorUp size={22} /><h3>Power BI pending</h3><p>The web dashboard proves semantic-view usefulness; it does not prove a Power BI connection, .pbix artifact, or published report.</p></div>
      </div>
      <DwChapterNavigation slug="analytics" />
    </>
  );
}
