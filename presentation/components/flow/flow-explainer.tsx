"use client";

import { ArrowRight, Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import type { FlowStory } from "@/content/flow-stories";

const STEP_DURATION_MS = 5000;

export function FlowExplainer({ story, compact = false, autoPlay = true }: { story: FlowStory; compact?: boolean; autoPlay?: boolean }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(!autoPlay);
  const titleId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const playing = !reduceMotion && !userPaused;
  const current = story.steps[index];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((value) => (value + 1) % story.steps.length);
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

  function goTo(next: number) {
    setUserPaused(true);
    setIndex((next + story.steps.length) % story.steps.length);
  }

  function replay() {
    setIndex(0);
    setUserPaused(!autoPlay || Boolean(reduceMotion));
  }

  return (
    <section
      className={`flow-explainer${compact ? " flow-explainer--compact" : ""}${playing ? " is-playing" : " is-paused"}`}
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
          <p>{current.description}</p>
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
    </section>
  );
}
