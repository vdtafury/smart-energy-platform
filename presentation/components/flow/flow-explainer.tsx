"use client";

import { ArrowRight, Info, Pause, Play, RotateCcw, SkipBack, SkipForward, X } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import type { FlowStory } from "@/content/flow-stories";
import { flowTargets } from "./flow-targets";

const STEP_DURATION_MS = 5000;

export type FlowVariant = "rail" | "spine" | "orbit" | "ledger";

export function FlowExplainer({
  story,
  compact = false,
  autoPlay = true,
  variant = "rail",
}: {
  story: FlowStory;
  compact?: boolean;
  autoPlay?: boolean;
  variant?: FlowVariant;
}) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(!autoPlay);
  const [details, setDetails] = useState(false);
  const [guideActive, setGuideActive] = useState(false);
  const titleId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const playing = !reduceMotion && !userPaused;
  const current = story.steps[index];
  const targetSelector = flowTargets[story.id]?.[current.id];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setIndex((value) => (value + 1) % story.steps.length);
        setDetails(false);
      }
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [playing, story.steps.length]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || stage.scrollWidth <= stage.clientWidth) return;
    const active = stage.querySelector<HTMLElement>("button[aria-current='step']");
    if (!active) return;
    const stageRect = stage.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const left = stage.scrollLeft + activeRect.left - stageRect.left - (stage.clientWidth - activeRect.width) / 2;
    stage.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  }, [index, reduceMotion]);

  useEffect(() => {
    document.querySelectorAll(".flow-spotlight-target").forEach((element) => element.classList.remove("flow-spotlight-target"));
    if (!guideActive || !targetSelector) return;
    const target = document.querySelector<HTMLElement>(targetSelector);
    const main = stageRef.current?.closest("main");
    if (!target) return;
    main?.classList.add("flow-guide-active");
    // Selection tabs are safe to synchronize; mutating action buttons are never activated by a guide.
    // Apply the DOM-only outline after React processes the real tab selection.
    const selection = target.matches("button[data-flow-activate='true']:not(.is-active)") ? target as HTMLButtonElement : null;
    selection?.click();
    target.classList.add("flow-spotlight-target");
    // React may replace the button's className while selecting the real tab.
    const frame = window.requestAnimationFrame(() => target.classList.add("flow-spotlight-target"));
    const timer = window.setTimeout(() => target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center", inline: "nearest" }), 120);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      main?.classList.remove("flow-guide-active");
      target.classList.remove("flow-spotlight-target");
    };
  }, [current.id, guideActive, reduceMotion, targetSelector]);

  function goTo(next: number) {
    setUserPaused(true);
    setIndex((next + story.steps.length) % story.steps.length);
    setDetails(false);
    setGuideActive(true);
  }

  function replay() {
    setIndex(0);
    setDetails(false);
    setGuideActive(false);
    setUserPaused(!autoPlay || Boolean(reduceMotion));
  }

  return (
    <section
      className={`flow-explainer flow-explainer--${variant}${compact ? " flow-explainer--compact" : ""}${playing ? " is-playing" : " is-paused"}`}
      aria-labelledby={titleId}
      style={{ "--flow-step-duration": `${STEP_DURATION_MS}ms` } as CSSProperties}
    >
      <div className="flow-explainer__header">
        <div>
          <p className="flow-explainer__eyebrow">{story.eyebrow}</p>
          <h2 id={titleId}>{story.title}</h2>
          <p>{story.description}</p>
        </div>
        <div className="flow-explainer__controls" aria-label="Guided flow controls">
          <span className="flow-explainer__play-state">{playing ? "PLAYING" : "PAUSED"}</span>
          <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous flow step" title="Previous step"><SkipBack size={15} aria-hidden="true" /></button>
          <button type="button" className="flow-explainer__play" onClick={() => setUserPaused((value) => !value)} disabled={Boolean(reduceMotion)} title={reduceMotion ? "Automatic playback is off because reduced motion is enabled" : undefined} aria-label={playing ? "Pause guided flow" : "Play guided flow"}>
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
          <button type="button" onClick={() => goTo(index + 1)} aria-label="Next flow step" title="Next step"><SkipForward size={15} aria-hidden="true" /></button>
          <button type="button" onClick={replay} aria-label="Restart guided flow" title="Restart"><RotateCcw size={15} aria-hidden="true" /></button>
        </div>
      </div>

      <div className="flow-explainer__stage" ref={stageRef}>
        <ol className="flow-nodes" aria-label={`${story.title} stages`}>
          {story.steps.map((step, stepIndex) => {
            const complete = stepIndex < index;
            const active = stepIndex === index;
            return (
              <li className={`${complete ? "is-complete" : ""}${active ? " is-active" : ""}`} key={step.id}>
                {stepIndex < story.steps.length - 1 && (
                  <span className="flow-node__connector" aria-hidden="true">
                    <i />
                    {active && <span className="flow-node__packet" key={current.id}><span>EVENT</span></span>}
                  </span>
                )}
                <button type="button" onClick={() => goTo(stepIndex)} aria-current={active ? "step" : undefined} aria-label={`Go to step ${stepIndex + 1}: ${step.label}`}>
                  <span className="flow-node__number">{complete ? "DONE" : String(stepIndex + 1).padStart(2, "0")}</span>
                  <strong>{step.label}</strong>
                  <small>{step.metric}</small>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flow-explainer__narration" aria-live={userPaused ? "polite" : "off"}>
        <div className="flow-explainer__caption" key={current.id}>
          <span>STEP {String(index + 1).padStart(2, "0")} / {String(story.steps.length).padStart(2, "0")}</span>
          <h3>{current.title}</h3>
          {details && <p>{current.description}</p>}
          <button type="button" className="flow-details-toggle" onClick={() => setDetails((value) => !value)} aria-expanded={details}><Info size={12} aria-hidden="true" />{details ? "Hide technical details" : "Technical details"}</button>
        </div>
        <div className="flow-event" key={`${current.id}-event`} aria-label={`${current.label} input and output`}>
          <span className="flow-event__label">TRANSFORMATION</span>
          <div>
            <span className="flow-event__input">{current.input}</span>
            <ArrowRight size={17} aria-hidden="true" />
            <strong>{current.output}</strong>
          </div>
          <span className="flow-event__scan" aria-hidden="true" />
        </div>
      </div>

      <div className="flow-explainer__progress" aria-hidden="true">
        <span style={{ width: `${((index + 1) / story.steps.length) * 100}%` }} />
      </div>
      {guideActive && targetSelector && <div className="flow-spotlight-bar" role="status">
        <span><i />GUIDING · {current.label}</span>
        <button type="button" onClick={() => setUserPaused((value) => !value)} disabled={Boolean(reduceMotion)} aria-label={playing ? "Pause spotlight guide" : "Play spotlight guide"}>{playing ? <Pause size={13} /> : <Play size={13} />}</button>
        <button type="button" onClick={() => goTo(index + 1)} aria-label="Next spotlight step"><SkipForward size={13} /></button>
        <button type="button" onClick={() => setGuideActive(false)} aria-label="Close spotlight guide"><X size={13} /></button>
      </div>}
    </section>
  );
}
