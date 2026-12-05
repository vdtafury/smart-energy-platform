"use client";

import { WattlineMark } from "@/components/brand";
import { Database, Home, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { dwChapterHref, dwChapters } from "@/content/data-warehouse";
import { dwFlowStories } from "@/content/flow-stories";
import { FlowExplainer, type FlowVariant } from "@/components/flow/flow-explainer";

const dwVariants: Record<string, FlowVariant> = {
  overview: "rail",
  sources: "ledger",
  ingestion: "spine",
  quality: "orbit",
  etl: "ledger",
  model: "orbit",
  olap: "spine",
  analytics: "rail",
  lectures: "ledger",
};

export function DwShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentIndex = dwChapters.findIndex((chapter) => pathname.endsWith(`/${chapter.slug}`));
  const current = currentIndex >= 0 ? dwChapters[currentIndex] : null;
  const progress = currentIndex >= 0 ? ((currentIndex + 1) / dwChapters.length) * 100 : 0;

  return (
    <div className="dw-app">
      <a className="skip-link" href="#main-content">Skip to DW chapter</a>
      <div className="dw-reading-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      {mobileOpen && <button className="dw-nav-backdrop" aria-label="Close DW navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`dw-sidebar${mobileOpen ? " is-open" : ""}`} aria-label="Data Warehouse chapters">
        <div className="dw-brand-row">
          <Link href="/data-warehouse" className="dw-brand" aria-label="Data Warehouse presentation home">
            <WattlineMark />
            <div><strong>wattline</strong><small>Data Warehouse</small></div>
          </Link>
          <button className="dw-nav-close" onClick={() => setMobileOpen(false)} aria-label="Close DW navigation"><X size={19} /></button>
        </div>
        <div className="dw-track-label"><span>INDEPENDENT COURSE TRACK</span></div>
        <Link href="/data-warehouse" className={`dw-overview-link${pathname === "/data-warehouse" ? " is-active" : ""}`} onClick={() => setMobileOpen(false)}>
          <Database size={16} aria-hidden="true" /><span>Presentation overview</span><small>00</small>
        </Link>
        <nav className="dw-chapter-nav" aria-label="DW presentation navigation">
          {dwChapters.map((chapter) => {
            const active = current?.slug === chapter.slug;
            return (
              <Link key={chapter.slug} href={dwChapterHref(chapter)} className={active ? "is-active" : ""} aria-current={active ? "page" : undefined} onClick={() => setMobileOpen(false)}>
                <span className="dw-nav-number">{chapter.number}</span>
                <span>{chapter.shortTitle}</span>
                {active && <i aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>
        <div className="dw-sidebar__evidence">
          <span><i /> VERIFIED SQL SNAPSHOT</span>
          <strong>10,560 facts · 0 count difference</strong>
          <small>Static executed evidence, not a live dashboard.</small>
        </div>
        <Link href="/" className="dw-home-link"><Home size={15} aria-hidden="true" />Experience home</Link>
      </aside>

      <div className="dw-workspace">
        <header className="dw-topbar">
          <div>
            <button className="dw-nav-menu" onClick={() => setMobileOpen(true)} aria-label="Open DW navigation"><Menu size={20} /></button>
            <span>DW / {current?.number ?? "00"}</span>
            <i />
            <strong>{current?.shortTitle ?? "Presentation overview"}</strong>
          </div>
          <div>
            <span className="dw-topbar__mode">POSTGRESQL EVIDENCE</span>
            <span className="dw-topbar__count">08 CHAPTERS</span>
          </div>
        </header>
        <main className="dw-main" id="main-content">
          <FlowExplainer key={current?.slug ?? "overview"} story={dwFlowStories[current?.slug ?? "overview"]} variant={dwVariants[current?.slug ?? "overview"] ?? "rail"} compact />
          {children}
        </main>
      </div>
    </div>
  );
}
