"use client";

import { CheckCircle2, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const stages = [
  { id: "extract", label: "EXTRACT", title: "Read the bounded source window", result: "10,605 CSV rows · batch identity fixed" },
  { id: "transform", label: "TRANSFORM", title: "Apply quality and conformed keys", result: "10,560 accepted · 45 quarantined" },
  { id: "stage", label: "STAGE", title: "Replace only this batch’s staging evidence", result: "Current-batch replay cleanup inside transaction" },
  { id: "load", label: "LOAD", title: "Insert facts with natural-key conflict protection", result: "ON CONFLICT source_reading_id → no duplicate fact" },
  { id: "reconcile", label: "RECONCILE", title: "Upsert one mathematical audit result", result: "CountDiff = 0 · KwhDiff = 0.0000" },
  { id: "watermark", label: "COMMIT", title: "Advance the checkpoint only on success", result: "2026-11-30T23:45:00Z · source ID 10560" },
] as const;

export function EtlReplayLab() {
  const reduceMotion = useReducedMotion();
  const [run, setRun] = useState(0);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (active >= stages.length - 1) {
        setPlaying(false);
      } else {
        setActive((value) => value + 1);
      }
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [active, playing]);

  function executeReplay() {
    setRun((value) => value + 1);
    setActive(reduceMotion ? stages.length - 1 : 0);
    setPlaying(!reduceMotion);
  }

  function toggleReplay() {
    if (playing) setPlaying(false);
    else if (active >= 0 && active < stages.length - 1) setPlaying(true);
    else executeReplay();
  }

  function reset() {
    setRun(0);
    setActive(-1);
    setPlaying(false);
  }

  return (
    <div className="dw-replay-lab">
      <div className="dw-replay-lab__top">
        <div><span className="dw-pill dw-pill--batch">ILLUSTRATIVE REPLAY · SAME BATCH ID</span><h3>Walk through the transactional load</h3><p>This animation explains the executed algorithm; the adjacent database evidence is the actual verification.</p></div>
        <div><button className="dw-button dw-button--small" onClick={toggleReplay}>{playing ? <Pause size={13} /> : <Play size={13} />}{playing ? "Pause replay" : active >= 0 && active < stages.length - 1 ? "Continue replay" : run === 0 ? "Run first load" : "Replay same batch"}</button><button className="dw-button dw-button--secondary dw-button--small" onClick={reset}><RotateCcw size={13} />Reset</button></div>
      </div>
      <div className="dw-replay-lab__steps">
        {stages.map((stage, index) => {
          const complete = active >= index;
          const current = active === index && playing;
          return <div key={stage.id} className={`${complete ? "is-complete" : ""}${current ? " is-current" : ""}`}><span>{complete ? <CheckCircle2 size={16} /> : index + 1}</span><div><small>{stage.label}</small><strong>{stage.title}</strong><p>{complete ? stage.result : "Waiting for this stage"}</p></div></div>;
        })}
      </div>
      <div className="dw-replay-lab__result" aria-live="polite">
        <span>SIMULATED EXECUTIONS IN THIS EXPLAINER</span><strong>{run === 0 ? "—" : Math.min(run, 2)}</strong>
        <div><small>FACTS</small><b>{active >= 3 ? "10,560" : "—"}</b></div>
        <div><small>QUARANTINE</small><b>{active >= 3 ? "45" : "—"}</b></div>
        <div><small>RECONCILIATION RUNS</small><b>{active >= 4 ? "1" : "—"}</b></div>
      </div>
    </div>
  );
}
