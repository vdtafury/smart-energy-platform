"use client";

import { ArrowLeft, ArrowRight, Info, Maximize2, Minimize2, Pause, Play, RotateCcw, X } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { deckChapters, deckSlides } from "@/content/presentation-deck";
import { DeckScene } from "./deck-scenes";
import { WattlineMark } from "@/components/brand";

const BASE_SLIDE_TICKS = 8;
const FINALE_TICKS = 26;
const BASE_SLIDE_MS = BASE_SLIDE_TICKS * 1000;
const FINALE_MS = FINALE_TICKS * 1000;

export function PresentationDeck({ onExit }: { onExit: () => void }) {
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const exitRef = useRef<HTMLButtonElement>(null);
  const tickRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [details, setDetails] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const playing = !reduceMotion && !userPaused;
  const slide = deckSlides[index];
  const duration = (index === deckSlides.length - 1 ? FINALE_MS : BASE_SLIDE_MS) / speed;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    exitRef.current?.focus();
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("fullscreenchange", onFullscreen);
      if (dialog.open) dialog.close();
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, []);

  // One timeline drives progress, scene content and automatic transitions. Pausing
  // preserves the remaining time instead of restarting a separate timeout.
  useEffect(() => {
    if (!playing) return;
    const totalTicks = index === deckSlides.length - 1 ? FINALE_TICKS : BASE_SLIDE_TICKS;
    const timer = window.setInterval(() => {
      const next = tickRef.current + 1;
      if (next < totalTicks) {
        tickRef.current = next;
        setTick(next);
        return;
      }
      window.clearInterval(timer);
      if (index === deckSlides.length - 1) {
        tickRef.current = totalTicks;
        setTick(totalTicks);
        setHasEnded(true);
        setUserPaused(true);
      } else {
        tickRef.current = 0;
        setIndex((value) => value + 1);
        setTick(0);
        setDetails(false);
      }
    }, 1000 / speed);
    return () => window.clearInterval(timer);
  }, [index, playing, speed]);

  function goTo(next: number) {
    setUserPaused(true);
    setHasEnded(false);
    setIndex((next + deckSlides.length) % deckSlides.length);
    tickRef.current = 0;
    setTick(0);
    setDetails(false);
  }

  function togglePlay() {
    if (hasEnded) {
      setIndex(0);
      tickRef.current = 0;
      setTick(0);
      setHasEnded(false);
      setUserPaused(false);
      return;
    }
    setUserPaused((value) => !value);
  }

  function restart() {
    setIndex(0);
    tickRef.current = 0;
    setTick(0);
    setHasEnded(false);
    setDetails(false);
    setUserPaused(Boolean(reduceMotion));
  }

  async function exit() {
    // Fullscreen changes viewport geometry asynchronously. Unmounting the dialog
    // before it settles can move the underlying page scroll even with focus({ preventScroll }).
    if (document.fullscreenElement && document.exitFullscreen) {
      try { await document.exitFullscreen(); } catch { /* Browser denied fullscreen exit; still close the deck. */ }
    }
    onExit();
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen?.();
    else await dialogRef.current?.requestFullscreen?.();
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const dialog = dialogRef.current;
      if (event.key === "Tab" && dialog) {
        const focusable = Array.from(dialog.querySelectorAll<HTMLElement>("button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])")).filter((element) => element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
          event.preventDefault();
          first?.focus();
        }
        return;
      }
      if (target instanceof HTMLSelectElement || target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable)) return;
      if (event.key === "ArrowRight") { event.preventDefault(); goTo(index + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); goTo(index - 1); }
      // Preserve native Space activation when a real control has keyboard focus.
      if (event.key === " " && !(target instanceof HTMLButtonElement)) { event.preventDefault(); togglePlay(); }
      if (event.key.toLowerCase() === "d") setDetails((value) => !value);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return <dialog ref={dialogRef} className={`presentation-deck${playing ? " is-playing" : " is-paused"}`} aria-labelledby="deck-title" onCancel={(event) => { event.preventDefault(); void exit(); }}>
    <div className="deck-frame">
      <header className="deck-header">
        <div className="deck-brand"><WattlineMark /><div><strong>wattline</strong><small>GUIDED SYSTEM TOUR</small></div></div>
        <nav className="deck-chapters" aria-label="Presentation chapters">{deckChapters.map((chapter) => {
          const chapterIndex = deckSlides.findIndex((item) => item.chapter === chapter);
          return <button key={chapter} className={slide.chapter === chapter ? "is-active" : ""} onClick={() => goTo(chapterIndex)} aria-current={slide.chapter === chapter ? "step" : undefined}>{chapter}</button>;
        })}</nav>
        <div className="deck-header__actions">
          <button className={details ? "is-active" : ""} onClick={() => setDetails((value) => !value)} aria-pressed={details}><Info size={15} /><span>Details</span></button>
          <button onClick={() => void toggleFullscreen().catch(() => undefined)} aria-label={fullscreen ? "Exit browser fullscreen" : "Enter browser fullscreen"}>{fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
          <button ref={exitRef} onClick={() => void exit()} aria-label="Exit presentation"><X size={18} /><span>Exit</span></button>
        </div>
      </header>

      <div className="deck-progress" aria-hidden="true"><span key={index} className="deck-progress__fill" style={{ "--deck-slide-duration": `${duration}ms` } as CSSProperties} /></div>

      <main className="deck-main">
        <section className="deck-copy" aria-live={userPaused ? "polite" : "off"}>
          <div className="deck-copy__index"><span>{String(index + 1).padStart(2, "0")}</span><i />{String(deckSlides.length).padStart(2, "0")}</div>
          <p className="deck-eyebrow">{slide.eyebrow}</p>
          <h1 id="deck-title" key={slide.id}>{slide.title}</h1>
          <p className="deck-caption">{slide.caption}</p>
          <div className="deck-evidence"><span>EVIDENCE BOUNDARY</span><p>{slide.evidence}</p></div>
          <div className="deck-speed"><label htmlFor="deck-speed">PLAYBACK SPEED</label><select id="deck-speed" value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value="0.5">0.5× · deliberate</option><option value="1">1× · presentation</option><option value="1.5">1.5× · quick tour</option></select><small>← → navigate · Space pause · D details</small></div>
        </section>

        <section className={`deck-visual deck-visual--${slide.kind}`} key={slide.id} aria-label={`${slide.chapter} animated explanation`}>
          <DeckScene kind={slide.kind} tick={tick} playing={playing} speed={speed} />
          {details && <aside className="deck-details"><span>TECHNICAL DETAILS / {slide.chapter.toUpperCase()}</span><button onClick={() => setDetails(false)} aria-label="Close technical details"><X size={16} /></button><ul>{slide.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></aside>}
        </section>
      </main>

      <footer className="deck-footer">
        <div className="deck-controls">
          <button onClick={() => goTo(index - 1)} aria-label="Previous presentation scene"><ArrowLeft size={17} /></button>
          <button className="deck-controls__play" onClick={togglePlay} disabled={Boolean(reduceMotion)} aria-label={playing ? "Pause presentation" : hasEnded ? "Replay presentation" : "Play presentation"}>{playing ? <Pause size={16} /> : <Play size={16} />}<span>{playing ? "Pause" : hasEnded ? "Replay" : "Play"}</span></button>
          <button onClick={() => goTo(index + 1)} aria-label="Next presentation scene"><ArrowRight size={17} /></button>
          <button onClick={restart} aria-label="Restart presentation"><RotateCcw size={16} /></button>
        </div>
        <ol className="deck-scene-rail" aria-label="Presentation scenes">{deckSlides.map((item, sceneIndex) => <li key={item.id} className={`${sceneIndex < index ? "is-complete" : ""}${sceneIndex === index ? " is-active" : ""}`}><button onClick={() => goTo(sceneIndex)} aria-current={sceneIndex === index ? "step" : undefined}><span>{String(sceneIndex + 1).padStart(2, "0")}</span><strong>{item.chapter}</strong><small>{item.kind === "source" ? "Raw event" : item.kind === "canonical" ? "Normalize" : item.kind === "commit" ? "Commit + SSE" : item.kind === "alert" ? "Lifecycle" : item.kind === "etl" ? "Double replay" : item.kind === "star" ? "Star grain" : item.kind === "olap" ? "Five operations" : "Evidence"}</small></button></li>)}</ol>
        <span className="deck-play-state">{playing ? "AUTOPLAY" : "PAUSED"}</span>
      </footer>
    </div>
  </dialog>;
}
