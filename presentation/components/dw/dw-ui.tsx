import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Code2, Database, FileCheck2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { dwEvidenceMeta } from "@/content/dw-evidence";
import { adjacentDwChapters, dwChapterHref } from "@/content/data-warehouse";

export function DwPageIntro({
  chapterNumber,
  eyebrow,
  title,
  description,
  dwIds,
  icon: Icon,
}: {
  chapterNumber: string;
  eyebrow: string;
  title: string;
  description: string;
  dwIds: string[];
  icon: LucideIcon;
}) {
  return (
    <div className="dw-page-intro">
      <div>
        <div className="eyebrow"><Icon size={14} aria-hidden="true" />{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="dw-chapter-stamp">
        <span>CHAPTER</span><strong>{chapterNumber}</strong>
        <div>{dwIds.map((id) => <code key={id}>{id}</code>)}</div>
      </div>
    </div>
  );
}

export function DwSectionTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="dw-section-title">
      <div><span>{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>
      {action}
    </div>
  );
}

export function DwEvidenceStrip({ label = "EXECUTED POSTGRESQL EVIDENCE" }: { label?: string }) {
  return (
    <div className="dw-evidence-strip" role="note">
      <FileCheck2 size={18} aria-hidden="true" />
      <div><strong>{label}</strong><span>{dwEvidenceMeta.database} · {dwEvidenceMeta.executedOn} · batch {dwEvidenceMeta.batchId}</span></div>
      <dl>
        <div><dt>FACTS</dt><dd>{dwEvidenceMeta.factRows.toLocaleString("en-US")}</dd></div>
        <div><dt>QUARANTINED</dt><dd>{dwEvidenceMeta.quarantinedRows}</dd></div>
        <div><dt>COUNT DIFF</dt><dd>{dwEvidenceMeta.countDiff}</dd></div>
        <div><dt>kWh DIFF</dt><dd>{dwEvidenceMeta.kwhDiff}</dd></div>
      </dl>
    </div>
  );
}

export function DwCallout({ title, children, tone = "info" }: { title: string; children: ReactNode; tone?: "info" | "success" | "warning" }) {
  return (
    <div className={`dw-callout dw-callout--${tone}`} role={tone === "warning" ? "note" : undefined}>
      {tone === "success" ? <CheckCircle2 size={19} aria-hidden="true" /> : tone === "warning" ? <CircleAlert size={19} aria-hidden="true" /> : <Database size={19} aria-hidden="true" />}
      <div><strong>{title}</strong><div>{children}</div></div>
    </div>
  );
}

export function DwSqlBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="dw-sql-block">
      <div><Code2 size={14} aria-hidden="true" /><span>{label}</span><small>POSTGRESQL 16</small></div>
      <pre><code>{children}</code></pre>
    </div>
  );
}

export function DwChapterNavigation({ slug }: { slug: string }) {
  const { previous, next } = adjacentDwChapters(slug);
  return (
    <nav className="dw-chapter-navigation" aria-label="Adjacent DW chapters">
      {previous ? (
        <Link href={dwChapterHref(previous)} className="dw-chapter-navigation__previous"><ArrowLeft size={18} aria-hidden="true" /><span><small>PREVIOUS · {previous.number}</small><strong>{previous.shortTitle}</strong></span></Link>
      ) : <Link href="/data-warehouse" className="dw-chapter-navigation__previous"><ArrowLeft size={18} aria-hidden="true" /><span><small>PREVIOUS · 00</small><strong>Presentation overview</strong></span></Link>}
      {next ? (
        <Link href={dwChapterHref(next)} className="dw-chapter-navigation__next"><span><small>NEXT · {next.number}</small><strong>{next.shortTitle}</strong></span><ArrowRight size={18} aria-hidden="true" /></Link>
      ) : <Link href="/data-warehouse/lectures#oral-defense" className="dw-chapter-navigation__next"><span><small>COMPLETE THE TRACK</small><strong>Oral defense checklist</strong></span><ArrowRight size={18} aria-hidden="true" /></Link>}
    </nav>
  );
}

export function DwStatusBadge({ status }: { status: "VERIFIED" | "IMPLEMENTED" | "OPTIONAL" }) {
  return <span className={`dw-status dw-status--${status.toLowerCase()}`}><i />{status}</span>;
}
