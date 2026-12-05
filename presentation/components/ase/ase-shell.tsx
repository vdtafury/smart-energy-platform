"use client";

import { WattlineMark } from "@/components/brand";
import { Braces, CheckCircle2, Home, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { aseChapterHref, aseChapters } from "@/content/ase";
import { aseFlowStories } from "@/content/ase-flow-stories";
import { FlowExplainer, type FlowVariant } from "@/components/flow/flow-explainer";

const aseVariants: Record<string, FlowVariant> = {
  overview: "orbit",
  requirements: "ledger",
  modeling: "spine",
  architecture: "rail",
  behavior: "orbit",
  verification: "ledger",
};

export function AseShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const currentIndex = aseChapters.findIndex((chapter) => pathname.endsWith(`/${chapter.slug}`));
  const current = currentIndex >= 0 ? aseChapters[currentIndex] : null;
  const progress = currentIndex >= 0 ? ((currentIndex + 1) / aseChapters.length) * 100 : 0;

  function closeNavigation(restoreFocus = false) {
    setMobileOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => menuRef.current?.focus({ preventScroll: true }));
  }
  function openNavigation() {
    setMobileOpen(true);
    window.requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
  }
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") closeNavigation(true); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return <div className="ase-app">
    <a className="skip-link" href="#main-content">Skip to ASE chapter</a>
    <div className="ase-reading-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
    {mobileOpen && <button className="ase-nav-backdrop" aria-label="Close ASE navigation" onClick={() => closeNavigation(true)} />}
    <aside id="ase-navigation" className={`ase-sidebar${mobileOpen ? " is-open" : ""}`} aria-label="Advanced Software Engineering chapters">
      <div className="ase-brand-row"><Link href="/software-engineering" className="ase-brand" aria-label="Advanced Software Engineering presentation home" onClick={() => closeNavigation()}><WattlineMark /><div><strong>wattline</strong><small>Software Engineering</small></div></Link><button ref={closeRef} className="ase-nav-close" onClick={() => closeNavigation(true)} aria-label="Close ASE navigation"><X size={19} /></button></div>
      <div className="ase-track-label"><span>INDEPENDENT COURSE TRACK</span></div>
      <Link href="/software-engineering" className={`ase-overview-link${pathname === "/software-engineering" ? " is-active" : ""}`} onClick={() => closeNavigation()}><Braces size={16} aria-hidden="true" /><span>Presentation overview</span><small>00</small></Link>
      <nav className="ase-chapter-nav" aria-label="ASE presentation navigation">{aseChapters.map((chapter) => { const active = current?.slug === chapter.slug; return <Link key={chapter.slug} href={aseChapterHref(chapter)} className={active ? "is-active" : ""} aria-current={active ? "page" : undefined} onClick={() => closeNavigation()}><span className="ase-nav-number">{chapter.number}</span><span>{chapter.shortTitle}</span>{active && <i aria-hidden="true" />}</Link>; })}</nav>
      <div className="ase-sidebar__evidence"><span><i /> EXECUTED BASELINE</span><strong>4 CI jobs · real PostgreSQL + SSE</strong><small>Focused tests, integration and explicit open scope.</small></div>
      <a className="ase-sidebar__run" href="https://github.com/vdtafury/smart-energy-platform/actions/runs/47399848291" target="_blank" rel="noreferrer"><CheckCircle2 size={14} />Baseline Actions run ↗</a>
      <Link href="/" className="ase-home-link"><Home size={15} aria-hidden="true" />Experience home</Link>
    </aside>
    <div className="ase-workspace"><header className="ase-topbar"><div><button ref={menuRef} className="ase-nav-menu" onClick={openNavigation} aria-label="Open ASE navigation" aria-expanded={mobileOpen} aria-controls="ase-navigation"><Menu size={20} /></button><span>ASE / {current?.number ?? "00"}</span><i /><strong>{current?.shortTitle ?? "Presentation overview"}</strong></div><div><span className="ase-topbar__mode">CODE + MODELS + TESTS</span><span className="ase-topbar__count">05 CHAPTERS</span></div></header><main className="ase-main" id="main-content"><FlowExplainer key={current?.slug ?? "overview"} story={aseFlowStories[current?.slug ?? "overview"]} variant={aseVariants[current?.slug ?? "overview"] ?? "orbit"} compact />{children}</main></div>
  </div>;
}
