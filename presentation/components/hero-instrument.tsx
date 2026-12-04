"use client";

import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

const steps = [
  { number: "01", title: "Sources", detail: "Seven JSON and CSV adapters for synthetic telemetry and measured archives." },
  { number: "02", title: "Operational API", detail: "Authentication, validation, exact-retry handling, and threshold alerts." },
  { number: "03", title: "PostgreSQL", detail: "Durable readings with original observation time and source lineage." },
  { number: "04", title: "Data Warehouse", detail: "Repeatable ETL, reconciliation, dimensional analysis, and OLAP." },
];

export function HeroInstrument() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduceMotion || paused) return;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % steps.length), 2800);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  return (
    <section className="system-overview" aria-label="Animated platform architecture overview">
      <div className="system-overview__header">
        <div><span>PLATFORM OVERVIEW</span><h2>One canonical reading model.</h2></div>
        <div className="system-overview__meta"><small>V008</small>{!reduceMotion && <button type="button" className="system-overview__toggle" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play architecture overview" : "Pause architecture overview"}>{paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}</button>}</div>
      </div>
      <div className="system-overview__flow">
        {steps.map((step, index) => (
          <div className={`system-overview__step${index === active ? " is-active" : ""}${index < active ? " is-complete" : ""}`} key={step.number}>
            <span>{step.number}</span>
            <div><h3>{step.title}</h3><p>{step.detail}</p></div>
          </div>
        ))}
      </div>
      <div className="system-overview__timeline" aria-hidden="true"><span style={{ width: `${((active + 1) / steps.length) * 100}%` }} /></div>
      <div className="system-overview__footer">
        <strong>3,456 archived measurements</strong>
        <span>HTTP → PostgreSQL → ETL verified</span>
      </div>
    </section>
  );
}
