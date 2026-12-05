"use client";

import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Pause, Play, SkipForward } from "lucide-react";
import { type CSSProperties, useEffect, useState } from "react";
import type { FlowStory } from "@/content/flow-stories";

type Lane = {
  id: string;
  label: string;
  detail: string;
  path: string;
  delay: number;
  duration: number;
};

/**
 * Four heterogeneous lanes converge into one canonical trunk, pass the
 * transactional gate, and only then split into analytical surfaces.
 * Motion is a single continuous journey, not a per-card entrance effect.
 */
const lanes: Lane[] = [
  {
    id: "stream",
    label: "Streaming JSON",
    detail: "live telemetry",
    path: "M28,46 C150,46 210,110 330,110",
    delay: 0,
    duration: 5.4,
  },
  {
    id: "batch",
    label: "Batch CSV",
    detail: "daily archive",
    path: "M28,86 C150,86 220,110 330,110",
    delay: 1.35,
    duration: 5.4,
  },
  {
    id: "measured",
    label: "Measured archive",
    detail: "3,456 measured rows",
    path: "M28,132 C150,132 220,110 330,110",
    delay: 2.7,
    duration: 5.4,
  },
  {
    id: "legacy",
    label: "Legacy replay",
    detail: "exact retry",
    path: "M28,172 C150,172 210,110 330,110",
    delay: 4.05,
    duration: 5.4,
  },
];

const trunkPath = "M330,110 H520";
const warehousePath = "M520,110 H690";
const branchPaths = ["M690,110 C760,110 760,52 900,52", "M690,110 C760,110 760,168 900,168"];

const stages = [
  { id: "intake", x: 330, y: 110, title: "Canonical intake", meta: "7 adapters · 1 contract", detail: "7 source layouts → one event", place: "below" },
  { id: "gate", x: 520, y: 110, title: "Transactional gate", meta: "validated · committed", detail: "45 rejected · 0 silently lost", place: "above" },
  { id: "warehouse", x: 690, y: 110, title: "Star warehouse", meta: "fact + 6 dimensions", detail: "10,560 facts · 10K batch", place: "below" },
  { id: "decision", x: 900, y: 52, title: "OLAP answer", meta: "verified rollup", detail: "167,075 EGP reconciled", place: "left" },
  { id: "ops", x: 900, y: 168, title: "Live operations", meta: "alert → action", detail: "88.18 kW peak → alert", place: "left" },
] as const;

/** Seven narration steps, five visible nodes. */
const stageByStep = ["intake", "intake", "gate", "gate", "ops", "warehouse", "decision"];

export function PipelineField({ story }: { story: FlowStory }) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const playing = !reduceMotion && !paused;
  const step = story.steps[Math.min(active, story.steps.length - 1)];
  const activeStage = stageByStep[Math.min(active, stageByStep.length - 1)];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((value) => (value + 1) % story.steps.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [playing, story.steps.length]);

  return (
    <section className="pipeline-field" aria-labelledby="pipeline-field-title">
      <header className="pipeline-field__header">
        <div>
          <p className="pipeline-field__eyebrow">THE COMPLETE DATA JOURNEY</p>
          <h2 id="pipeline-field-title">One reading, followed end to end.</h2>
          <p className="pipeline-field__lede">
            Every packet is a single measurement. It keeps its identity through intake, commit, modelling, and analysis.
          </p>
        </div>
        <div className="pipeline-field__controls">
          <span className={`pipeline-field__state${playing ? " is-live" : ""}`}>{playing ? "LIVE" : "HELD"}</span>
          <button
            type="button"
            className="pipeline-field__button"
            onClick={() => setPaused((value) => !value)}
            disabled={Boolean(reduceMotion)}
            aria-label={playing ? "Pause the pipeline journey" : "Resume the pipeline journey"}
          >
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="pipeline-field__button"
            onClick={() => setActive((value) => (value + 1) % story.steps.length)}
            aria-label="Advance the pipeline narration"
          >
            <SkipForward size={13} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="pipeline-field__stage">
        <div className="pipeline-field__canvas-wrap">
        <svg className="pipeline-field__canvas" viewBox="0 0 960 220" role="img" aria-label="Four source lanes converge into a canonical intake, pass a transactional gate, and reach the warehouse, OLAP answers, and live operations.">
          <defs>
            <linearGradient id="pf-wire" x1="0" x2="1">
              <stop offset="0%" stopColor="#0a6e5a" stopOpacity="0.12" />
              <stop offset="55%" stopColor="#0a6e5a" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#0a6e5a" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="pf-packet" x1="0" x2="1">
              <stop offset="0%" stopColor="#0d8068" />
              <stop offset="100%" stopColor="#075043" />
            </linearGradient>
            <radialGradient id="pf-halo">
              <stop offset="0%" stopColor="#0a6e5a" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0a6e5a" stopOpacity="0" />
            </radialGradient>
            {lanes.map((lane) => (
              <path key={`def-${lane.id}`} id={`pf-lane-${lane.id}`} d={lane.path} />
            ))}
            <path id="pf-trunk" d={trunkPath} />
            <path id="pf-warehouse" d={warehousePath} />
            {branchPaths.map((path, index) => (
              <path key={`def-branch-${index}`} id={`pf-branch-${index}`} d={path} />
            ))}
          </defs>

          <g className="pipeline-field__wires" aria-hidden="true">
            {lanes.map((lane) => (
              <path key={`wire-${lane.id}`} d={lane.path} stroke="url(#pf-wire)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            ))}
            <path d={trunkPath} stroke="url(#pf-wire)" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d={warehousePath} stroke="url(#pf-wire)" strokeWidth="2" fill="none" strokeLinecap="round" />
            {branchPaths.map((path, index) => (
              <path key={`wire-branch-${index}`} d={path} stroke="url(#pf-wire)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            ))}
          </g>

          <g className="pipeline-field__lanes" aria-hidden="true">
            {lanes.map((lane) => (
              <text key={`label-${lane.id}`} x="30" y={lane.id === "stream" ? 32 : lane.id === "batch" ? 72 : lane.id === "measured" ? 118 : 158} className="pipeline-field__lane-label">
                {lane.label}
                <tspan className="pipeline-field__lane-detail" dx="6">· {lane.detail}</tspan>
              </text>
            ))}
          </g>

          {!reduceMotion && (
            <g className="pipeline-field__packets" aria-hidden="true">
              {lanes.map((lane) => (
                <circle key={`packet-${lane.id}`} r="3.6" fill="url(#pf-packet)" opacity="0">
                  <animateMotion dur={`${lane.duration}s`} begin={`${lane.delay}s`} repeatCount="indefinite" rotate="auto">
                    <mpath href={`#pf-lane-${lane.id}`} />
                  </animateMotion>
                  <animate attributeName="opacity" values="0;1;1;0.9" keyTimes="0;0.08;0.86;1" dur={`${lane.duration}s`} begin={`${lane.delay}s`} repeatCount="indefinite" />
                </circle>
              ))}
              {[0, 1].map((index) => (
                <circle key={`trunk-${index}`} r="3.2" fill="#0a6e5a" opacity="0">
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1" dur="2.6s" begin={`${index * 1.3}s`} repeatCount="indefinite" />
                  <animateMotion dur="2.6s" begin={`${index * 1.3}s`} repeatCount="indefinite">
                    <mpath href="#pf-trunk" />
                  </animateMotion>
                </circle>
              ))}
              {[0, 1].map((index) => (
                <circle key={`wh-${index}`} r="3.2" fill="#0a6e5a" opacity="0">
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1" dur="3.4s" begin={`${index * 1.7}s`} repeatCount="indefinite" />
                  <animateMotion dur="3.4s" begin={`${index * 1.7}s`} repeatCount="indefinite">
                    <mpath href="#pf-warehouse" />
                  </animateMotion>
                </circle>
              ))}
              {branchPaths.map((_, index) => (
                <circle key={`branch-${index}`} r="2.8" fill="#2f4a68" opacity="0">
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.88;1" dur="3.8s" begin={`${index * 1.9}s`} repeatCount="indefinite" />
                  <animateMotion dur="3.8s" begin={`${index * 1.9}s`} repeatCount="indefinite">
                    <mpath href={`#pf-branch-${index}`} />
                  </animateMotion>
                </circle>
              ))}
            </g>
          )}

          <g className="pipeline-field__stages">
            {stages.map((stage) => (
              <g key={stage.id} className="pipeline-field__stage-node">
                <circle cx={stage.x} cy={stage.y} r="26" fill="url(#pf-halo)" />
                <circle cx={stage.x} cy={stage.y} r="6.5" fill="#ffffff" stroke="#0a6e5a" strokeWidth="1.6" />
                <circle cx={stage.x} cy={stage.y} r="2.4" fill="#0a6e5a" />
              </g>
            ))}
          </g>
        </svg>

        <ol className="pipeline-field__nodes" aria-label="Pipeline stages with their evidence">
          {stages.map((stage) => (
            <li
              key={`node-${stage.id}`}
              className={`pipeline-field__node is-${stage.place}${activeStage === stage.id ? " is-active" : ""}`}
              style={{ "--nx": `${(stage.x / 960) * 100}%`, "--ny": `${(stage.y / 220) * 100}%` } as CSSProperties}
              aria-current={activeStage === stage.id ? "step" : undefined}
            >
              <strong>{stage.title}</strong>
              <span>{stage.detail}</span>
            </li>
          ))}
        </ol>
        </div>

        <p className="pipeline-field__scope">
          Two executed runs, never merged: the 10K batch produces 10,560 facts from 3 sites and 10 meters; the measured archive replays 3,456 measured rows from its own three archives.
        </p>

        <ul className="pipeline-field__legend" aria-label="Pipeline stage legend">
          {stages.map((stage) => (
            <li key={stage.id}>
              <strong>{stage.title}</strong>
              <span>{stage.meta}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pipeline-field__narration">
        <div className="pipeline-field__caption" key={step.id}>
          <span>
            STEP {String(active + 1).padStart(2, "0")} / {String(story.steps.length).padStart(2, "0")} · {step.label}
          </span>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </div>
        <div className="pipeline-field__metrics">
          <div>
            <span>ACCEPTED</span>
            <strong>10,560</strong>
          </div>
          <div>
            <span>QUARANTINED</span>
            <strong>45</strong>
          </div>
          <div>
            <span>BALANCE</span>
            <strong>0.0000</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
