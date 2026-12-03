import { ArrowLeft, ArrowRight, Presentation } from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function TrackLanding({
  trackNumber,
  eyebrow,
  title,
  description,
  chapters,
}: {
  trackNumber: string;
  eyebrow: string;
  title: string;
  description: string;
  chapters: string[];
}) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main className="track-page" id="main-content">
        <section className="shell track-landing">
          <div className="track-landing__copy">
            <p className="hero__eyebrow"><span />{eyebrow}</p>
            <h1>{title}</h1>
            <p>{description}</p>
            <div className="track-landing__status"><Presentation size={16} aria-hidden="true" />Independent presentation · dedicated build queued</div>
            <div className="hero__actions">
              <Link className="button button--primary" href="/"><ArrowLeft size={16} />Back to experiences</Link>
              <Link className="button button--text" href="/platform">Open core platform<ArrowRight size={16} /></Link>
            </div>
          </div>
          <aside className="track-chapters" aria-label="Planned chapters">
            <div className="track-chapters__topline"><span>TRACK {trackNumber}</span><span>SEPARATE PRESENTATION</span></div>
            <h2>Planned chapter sequence</h2>
            <ol>
              {chapters.map((chapter, index) => (
                <li key={chapter}><span>{String(index + 1).padStart(2, "0")}</span><p>{chapter}</p><small>PLANNED</small></li>
              ))}
            </ol>
            <p className="track-chapters__note">This cover establishes the independent route only. Its presentation content has not been mixed into the core product.</p>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
