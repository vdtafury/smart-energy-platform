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

      <DwSectionTitle eyebrow="DW-12 · POWER BI TASK 7" title="An editable PBIP now exists. Desktop evidence is still open." description="The repository contains a real Power BI Project source tree with a PostgreSQL Import model, six star relationships, 19 DAX measures, and two report pages. Static source and SQL acceptance checks have run; Desktop open/refresh/render, a saved .pbix, screenshots, and Service publication have not." />
      <div className="dw-powerbi-status">
        <div className="dw-powerbi-status__ready"><CheckCircle2 size={22} /><span>READY</span><h3>Canonical SQL views</h3><p>KPI, hourly profile, site-period pivot, equipment consumption, and ETL governance expose reusable, documented measures.</p><code>data-platform/database/migrations/V004__create_dw_analytical_views.sql</code></div>
        <div className="dw-powerbi-status__ready"><FileChartColumn size={22} /><span>AUTHORED</span><h3>Editable PBIP project</h3><p>Two pages, 31 visuals, parameterized dw.* imports, six one-to-many relationships, and DAX acceptance measures are present in source form.</p><code>data-platform/analytics/powerbi/SmartEnergy.pbip</code></div>
        <div className="dw-powerbi-status__pending"><MonitorUp size={22} /><span>UNVERIFIED</span><h3>Desktop artifact & evidence</h3><p>Windows/Power BI Desktop must open, refresh, and render the project before Task 7 can be called verified. The web fallback above is not a .pbix substitute.</p><code>.pbix · Desktop refresh · screenshots · Service: not available</code></div>
      </div>
      <DwCallout title="Recommended next BI action" tone="warning">
        On Windows, open <code>data-platform/analytics/powerbi/SmartEnergy.pbip</code>, set the PostgreSQL parameters and read-only credentials, refresh both pages, and reproduce the 99.58% quality KPI and other SQL totals. Then save the real .pbix and capture Model/view screenshots. Do not report the assignment’s Power BI component as complete before those checks.
      </DwCallout>

      <DwSectionTitle eyebrow="EVIDENCE CLASSIFICATION" title="Three honest labels for every visual" />
      <div className="dw-grid dw-grid--3">
        <div className="dw-card"><CheckCircle2 size={22} /><h3>Executed SQL snapshot</h3><p>Numbers on this page were returned by PostgreSQL from populated warehouse views. Static, reproducible, and traceable.</p></div>
        <div className="dw-card"><ShieldAlert size={22} /><h3>Synthetic measurements</h3><p>The readings were generated deterministically for engineering/academic validation. They are not physical meter or online grid feeds.</p></div>
        <div className="dw-card"><MonitorUp size={22} /><h3>Desktop evidence unverified</h3><p>The PBIP source is authored and statically checked; it does not yet prove a Power BI connection, refresh, rendered .pbix, or published report.</p></div>
      </div>
      <DwChapterNavigation slug="analytics" />
    </>
  );
}
