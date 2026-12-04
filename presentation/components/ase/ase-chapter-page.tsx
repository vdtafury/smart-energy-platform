import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { aseChapterHref, aseChapters, type AseChapter } from "@/content/ase";

export function AseChapterPage({ chapter, eyebrow, lede, children }: { chapter: AseChapter; eyebrow: string; lede: string; children: ReactNode }) {
  const index = aseChapters.findIndex((item) => item.slug === chapter.slug);
  const previous = index > 0 ? aseChapters[index - 1] : null;
  const next = index < aseChapters.length - 1 ? aseChapters[index + 1] : null;
  return <>
    <section className="ase-chapter-hero"><div><div className="eyebrow"><span>{chapter.number}</span>{eyebrow}</div><h1>{chapter.title}</h1><p>{lede}</p><div className="ase-chapter-hero__ids">{chapter.aseIds.map((id) => <span key={id}>{id}</span>)}</div></div><aside><span>CHAPTER POSITION</span><strong>{chapter.number}<small>/ 05</small></strong><div>{aseChapters.map((item) => <i key={item.slug} className={item.slug === chapter.slug ? "is-active" : ""} />)}</div><p><CheckCircle2 size={14} />Independent ASE navigation</p></aside></section>
    {children}
    <nav className="ase-chapter-pager" aria-label="ASE chapter pagination">{previous ? <Link href={aseChapterHref(previous)} className="is-previous"><ArrowLeft size={17} /><span><small>PREVIOUS · {previous.number}</small><strong>{previous.shortTitle}</strong></span></Link> : <Link href="/software-engineering" className="is-previous"><ArrowLeft size={17} /><span><small>BACK TO</small><strong>Presentation overview</strong></span></Link>}{next ? <Link href={aseChapterHref(next)} className="is-next"><span><small>NEXT · {next.number}</small><strong>{next.shortTitle}</strong></span><ArrowRight size={17} /></Link> : <Link href="/software-engineering" className="is-next"><span><small>COMPLETE</small><strong>Return to overview</strong></span><ArrowRight size={17} /></Link>}</nav>
  </>;
}
