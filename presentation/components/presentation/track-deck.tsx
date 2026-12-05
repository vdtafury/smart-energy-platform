"use client";

import { ArrowLeft, ArrowRight, Maximize2, Minimize2, Pause, Play, RotateCcw, X } from "lucide-react";
import { WattlineMark } from "@/components/brand";
import Link from "next/link";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { aseChapters } from "@/content/ase";
import { aseFlowStories } from "@/content/ase-flow-stories";
import { dwChapterHref, dwChapters } from "@/content/data-warehouse";
import { dwFlowStories, platformFlowStories } from "@/content/flow-stories";

export type DeckTrack = "project" | "dw" | "ase" | "platform";

type TrackSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  evidence: string;
  steps: { label: string; metric: string }[];
  href: string;
};

const SLIDE_MS = 11000;

function buildSlides(track: Exclude<DeckTrack, "project">): { label: string; subtitle: string; slides: TrackSlide[] } {
  if (track === "dw") {
    const chapters = [
      { slug: "overview", number: "00", shortTitle: "Overview", title: "From source complexity to decision clarity.", description: "A complete, evidence-led walkthrough of the analytical warehouse: integration, quality, incremental ETL, dimensional modeling, OLAP, and business intelligence.", href: "/data-warehouse" },
      ...dwChapters.map((chapter) => ({ slug: chapter.slug, number: chapter.number, shortTitle: chapter.shortTitle, title: chapter.title, description: chapter.description, href: dwChapterHref(chapter) })),
    ];
    return {
      label: "Data Warehouse",
      subtitle: "Independent course presentation",
      slides: chapters.map((chapter) => {
        const story = dwFlowStories[chapter.slug];
        return {
          id: `dw-${chapter.slug}`,
          eyebrow: `${chapter.number} · ${chapter.shortTitle.toUpperCase()}`,
          title: chapter.title,
          description: chapter.description,
          evidence: story ? `${story.steps.length} accountable stages · PostgreSQL executed evidence` : "PostgreSQL executed evidence",
          steps: story ? story.steps.map((step) => ({ label: step.label, metric: step.metric })) : [],
          href: chapter.href,
        };
      }),
    };
  }

  if (track === "ase") {
    const chapters = [
      { slug: "overview", number: "00", shortTitle: "Overview", title: "Software you can explain. Evidence you can execute.", description: "Five chapters connect requirements, models, object-oriented design, domain behavior and verification through one real Smart Energy backend.", href: "/software-engineering" },
      ...aseChapters.map((chapter) => ({ slug: chapter.slug, number: chapter.number, shortTitle: chapter.shortTitle, title: chapter.title, description: chapter.description, href: `/software-engineering/${chapter.slug}` })),
    ];
    return {
      label: "Software Engineering",
      subtitle: "Independent course presentation",
      slides: chapters.map((chapter) => {
        const story = aseFlowStories[chapter.slug];
        return {
          id: `ase-${chapter.slug}`,
          eyebrow: `${chapter.number} · ${chapter.shortTitle.toUpperCase()}`,
          title: chapter.title,
          description: chapter.description,
          evidence: story ? `${story.steps.length} modelling stages · executed checks and explicit open scope` : "Executed checks and explicit open scope",
          steps: story ? story.steps.map((step) => ({ label: step.label, metric: step.metric })) : [],
          href: chapter.href,
        };
      }),
    };
  }

  const platformOrder = [
    { slug: "overview", number: "00", title: "The operational workspace", href: "/platform" },
    { slug: "sites", number: "01", title: "Sites, equipment and meters", href: "/platform/sites" },
    { slug: "readings", number: "02", title: "Live readings and durable outcomes", href: "/platform/readings" },
    { slug: "alerts", number: "03", title: "Alert lifecycle and acknowledgement", href: "/platform/alerts" },
    { slug: "analytics", number: "04", title: "Accepted-energy analytics", href: "/platform/analytics" },
  ];
  return {
    label: "Core platform",
    subtitle: "Operational product tour",
    slides: platformOrder.map((item) => {
      const story = platformFlowStories[item.slug];
      return {
        id: `platform-${item.slug}`,
        eyebrow: `${item.number} · ${item.title.toUpperCase()}`,
        title: story?.title ?? item.title,
        description: story?.description ?? "",
        evidence: "Deterministic simulation · labelled in the interface",
        steps: story ? story.steps.map((step) => ({ label: step.label, metric: step.metric })) : [],
        href: item.href,
      };
    }),
  };
}

export function TrackDeck({ track, onExit }: { track: Exclude<DeckTrack, "project">; onExit: () => void }) {
  const content = buildSlides(track);
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const exitRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const playing = !reduceMotion && !paused;
  const slide = content.slides[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    exitRef.current?.focus();
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      if (dialog.open) dialog.close();
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, []);

  function goTo(next: number) {
    setPaused(true);
    setIndex((next + content.slides.length) % content.slides.length);
  }

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % content.slides.length);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [playing, content.slides.length]);

  async function exit() {
    if (document.fullscreenElement && document.exitFullscreen) {
      try { await document.exitFullscreen(); } catch { /* The browser refused; close anyway. */ }
    }
    onExit();
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLButtonElement && (event.key === " " || event.key === "Enter")) return;
      if (event.key === "ArrowRight") { event.preventDefault(); goTo(index + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); goTo(index - 1); }
      if (event.key === " ") { event.preventDefault(); setPaused((value) => !value); }
      if (event.key === "Escape") { event.preventDefault(); void exit(); }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  async function toggleFullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen?.();
    else await dialogRef.current?.requestFullscreen?.();
  }

  return (
    <dialog ref={dialogRef} className="presentation-deck track-deck" aria-label={`${content.label} guided presentation`} onCancel={(event) => { event.preventDefault(); void exit(); }}>
      <div className="deck-frame" style={{ "--deck-slide-duration": `${SLIDE_MS}ms` } as CSSProperties}>
        <header className="deck-header">
          <div className="deck-brand">
            <WattlineMark />
            <div><strong>wattline</strong><small>{content.subtitle.toUpperCase()}</small></div>
          </div>
          <nav className="deck-chapters" aria-label="Presentation chapters">
            {content.slides.map((item, itemIndex) => (
              <button key={item.id} type="button" className={itemIndex === index ? "is-active" : ""} aria-current={itemIndex === index ? "true" : undefined} onClick={() => goTo(itemIndex)}>
                {item.eyebrow.split(" · ")[1] ?? item.id}
              </button>
            ))}
          </nav>
          <div className="deck-header__actions">
            <button type="button" onClick={() => { void toggleFullscreen(); }} aria-label={fullscreen ? "Leave fullscreen" : "Enter fullscreen"}>
              {fullscreen ? <Minimize2 size={13} aria-hidden="true" /> : <Maximize2 size={13} aria-hidden="true" />}
            </button>
            <button ref={exitRef} type="button" onClick={() => { void exit(); }} aria-label="Close presentation"><X size={14} aria-hidden="true" /> Exit</button>
          </div>
        </header>

        <div className="deck-progress" aria-hidden="true">
          <span className="deck-progress__fill" key={`${slide.id}-progress`} />
        </div>

        <main className="deck-main">
          <section className="deck-copy" aria-live={paused ? "polite" : "off"}>
            <div className="deck-copy__index"><span>{String(index + 1).padStart(2, "0")}</span><i />{String(content.slides.length).padStart(2, "0")}</div>
            <p className="deck-eyebrow">{slide.eyebrow}</p>
            <h1 key={slide.id}>{slide.title}</h1>
            <p className="deck-caption">{slide.description}</p>
            <div className="deck-evidence"><span>EVIDENCE BOUNDARY</span><p>{slide.evidence}</p></div>
            <div className="deck-speed">
              <Link className="track-deck__open" href={slide.href}>Open this chapter</Link>
            </div>
          </section>

          <section className="deck-visual">
            <ol className="track-deck__steps">
              {slide.steps.map((step, stepIndex) => (
                <li key={`${slide.id}-${step.label}`} style={{ "--step-index": stepIndex } as CSSProperties}>
                  <span>{String(stepIndex + 1).padStart(2, "0")}</span>
                  <div><strong>{step.label}</strong><small>{step.metric}</small></div>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className="deck-footer">
          <div className="deck-controls">
            <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous slide"><ArrowLeft size={14} aria-hidden="true" /></button>
            <button type="button" className="deck-controls__play" onClick={() => setPaused((value) => !value)} disabled={Boolean(reduceMotion)} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />} {playing ? "Pause" : "Play"}</button>
            <button type="button" onClick={() => goTo(index + 1)} aria-label="Next slide"><ArrowRight size={14} aria-hidden="true" /></button>
            <button type="button" onClick={() => { setIndex(0); setPaused(true); }} aria-label="Restart presentation"><RotateCcw size={13} aria-hidden="true" /></button>
          </div>
          <ol className="deck-scene-rail" aria-label="Slide navigation">
            {content.slides.map((item, itemIndex) => (
              <li key={`rail-${item.id}`} className={`${itemIndex === index ? "is-active " : ""}${itemIndex < index ? "is-complete" : ""}`.trim()}>
                <button type="button" onClick={() => goTo(itemIndex)} aria-current={itemIndex === index ? "step" : undefined} aria-label={`Slide ${itemIndex + 1}: ${item.title}`}>
                  <span>{String(itemIndex + 1).padStart(2, "0")}</span>
                  <strong>{item.eyebrow.split(" · ")[1] ?? item.id}</strong>
                  <small>{item.steps.length ? `${item.steps.length} stages` : content.label}</small>
                </button>
              </li>
            ))}
          </ol>
          <span className="deck-play-state">{playing ? "AUTOPLAY" : "MANUAL"}</span>
        </footer>
      </div>
    </dialog>
  );
}
