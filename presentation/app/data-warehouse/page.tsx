import { ArrowRight, BarChart3, BookOpenCheck, CheckCircle2, CircleAlert, Database, FileCheck2, GitBranch, Layers3, ShieldCheck, Star, Zap } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { dwChapterHref, dwChapters } from "@/content/data-warehouse";
import { dwEvidenceMeta, dwKpi } from "@/content/dw-evidence";

export const metadata: Metadata = { title: "Data Warehouse Presentation" };

export default function DataWarehouseOverview() {
  return (
    <>
      <section className="dw-overview-hero">
        <div className="dw-overview-hero__copy">
          <div className="eyebrow"><Layers3 size={14} />INDEPENDENT DW COURSE PRESENTATION</div>
          <h1>From source complexity<br />to <span>decision clarity.</span></h1>
          <p>A complete, evidence-led walkthrough of the Smart Energy analytical warehouse: integration, quality, incremental ETL, dimensional modeling, OLAP, and business intelligence.</p>
          <div className="dw-overview-hero__actions"><Link className="dw-button" href="/data-warehouse/sources">Start chapter 01<ArrowRight size={15} /></Link><Link className="dw-button dw-button--secondary" href="/data-warehouse/lectures"><BookOpenCheck size={15} />Open lecture map</Link></div>
          <div className="dw-overview-hero__meta"><span><i />POSTGRESQL 16.11 EXECUTED</span><span>11 DAYS · UTC</span><span>SEED 42 · SYNTHETIC</span></div>
        </div>
        <div className="dw-overview-hero__visual" aria-label="Warehouse result summary">
          <div className="dw-hero-schema">
            <div className="dw-hero-schema__orbit dw-hero-schema__orbit--one" /><div className="dw-hero-schema__orbit dw-hero-schema__orbit--two" />
            <div className="dw-hero-schema__center"><Database size={29} /><span>ONE GRAIN</span><strong>1m—1h</strong><small>one declared source interval</small></div>
            {["DATE", "TIME", "SITE", "EQUIPMENT", "METER", "TARIFF"].map((label, index) => <span key={label} className={`dw-hero-schema__node dw-hero-schema__node--${index + 1}`}>{label}</span>)}
          </div>
          <div className="dw-hero-proof"><FileCheck2 size={18} /><div><span>EXACT REPLAY VERIFIED</span><strong>10,560 facts · 45 quarantined</strong></div><CheckCircle2 size={17} /></div>
        </div>
      </section>

      <div className="dw-overview-kpis">
        <div><span>SOURCE ROWS</span><strong>{dwEvidenceMeta.sourceRows.toLocaleString("en-US")}</strong><small>Deterministic historian CSV</small></div>
        <div><span>VALID FACTS</span><strong>{dwEvidenceMeta.factRows.toLocaleString("en-US")}</strong><small>15-minute synthetic batch · 3 sites · 10 meters</small></div>
        <div><span>TOTAL ENERGY</span><strong>{Math.round(dwKpi.totalEnergyKwh).toLocaleString("en-US")}</strong><small>synthetic snapshot · three Egyptian sites</small></div>
        <div><span>RECONCILIATION</span><strong>0 / 0.0000</strong><small>CountDiff / KwhDiff</small></div>
      </div>

      <section className="dw-overview-chapters">
        <div className="dw-section-title"><div><span>08-CHAPTER LEARNING PATH</span><h2>Follow the warehouse from input to insight.</h2><p>Each chapter stands on its own concept, implementation artifact, and executed evidence. Navigation and pacing belong only to this DW track.</p></div></div>
        <div className="dw-overview-chapters__grid">{dwChapters.map((chapter, index) => {
          const icons = [GitBranch, Layers3, ShieldCheck, Database, Star, BarChart3, Zap, BookOpenCheck];
          const Icon = icons[index];
          return <Link key={chapter.slug} href={dwChapterHref(chapter)}><div><span>{chapter.number}</span><Icon size={20} /></div><h3>{chapter.title}</h3><p>{chapter.description}</p><footer><span>{chapter.dwIds.join(" · ")}</span><ArrowRight size={16} /></footer></Link>;
        })}</div>
      </section>

      <section className="dw-overview-proof">
        <div><span>NOT JUST A DIAGRAM</span><h2>Evidence behind the presentation.</h2><p>The same batch was loaded twice into a real PostgreSQL database. Counts, views, replay behavior, and OLAP results were inspected—not inferred from transformation tests.</p><Link href="/data-warehouse/etl">Inspect ETL proof<ArrowRight size={14} /></Link></div>
        <div className="dw-overview-proof__checks">
          {["Clean migrations through V007", "10,605 = 10,560 facts + 45 rejects", "No duplicates after exact replay", "11 / 96 / 3 / 10 / 10 / 2 dimension rows · batch scope", "15 executed ROLLUP rows", "Reusable dw.vw_* semantic views"].map((check) => <span key={check}><CheckCircle2 size={15} />{check}</span>)}
        </div>
      </section>

      <section className="dw-overview-boundary">
        <CircleAlert size={22} /><div><h3>Evidence boundaries remain visible.</h3><p>Every number on this track belongs to the executed 10K batch: 3 of the 6 registered sites and 10 of its 36 meters. The operational registry behind it holds 6 sites, 36 equipment/meter pairs, 7 source adapters, and 3 tariffs (two of them priced). Readings are synthetic. This is a static executed SQL snapshot, not a live browser feed. The Power BI PBIP source is authored and statically checked, but Desktop refresh, .pbix, screenshots, and public deployment remain unverified. The functional <Link href="/platform">/platform</Link> and independent <Link href="/software-engineering">/software-engineering</Link> presentations are separate destinations.</p></div>
      </section>
    </>
  );
}
