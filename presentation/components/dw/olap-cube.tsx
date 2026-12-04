"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export const olapOperations = ["rollup", "drilldown", "slice", "dice", "pivot"] as const;
export type OlapOperation = (typeof olapOperations)[number];

const operationCopy: Record<OlapOperation, { input: string; output: string; note: string }> = {
  rollup: { input: "METER INTERVALS", output: "SITE TOTALS", note: "Detailed cells collapse into higher-grain summaries." },
  drilldown: { input: "MONTH TOTAL", output: "HOURLY DETAIL", note: "The same measure opens into a finer time grain." },
  slice: { input: "ALL TARIFFS", output: "PEAK ONLY", note: "One dimensional member selects a single layer." },
  dice: { input: "FULL CUBE", output: "FILTERED SUBCUBE", note: "Several filters isolate a precise analytical region." },
  pivot: { input: "SITE ROWS", output: "PERIOD COLUMNS", note: "Axes rotate; the underlying measurements do not change." },
};

export function OlapCube({ operation, playing = false, speed = 1, onOperationChange, compact = false }: {
  operation?: OlapOperation;
  playing?: boolean;
  speed?: number;
  onOperationChange?: (operation: OlapOperation) => void;
  compact?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [automaticOperation, setAutomaticOperation] = useState<OlapOperation>("slice");
  const selected = operation ?? automaticOperation;
  const copy = operationCopy[selected];

  useEffect(() => {
    if (operation || !playing || reduceMotion) return;
    const timer = window.setInterval(() => {
      setAutomaticOperation((current) => olapOperations[(olapOperations.indexOf(current) + 1) % olapOperations.length]);
    }, 1900 / speed);
    return () => window.clearInterval(timer);
  }, [operation, playing, reduceMotion, speed]);

  function choose(next: OlapOperation) {
    if (onOperationChange) onOperationChange(next);
    else setAutomaticOperation(next);
  }

  return (
    <div className={`olap-cube${compact ? " olap-cube--compact" : ""}`}>
      <div className="olap-cube__operations" aria-label="Animated OLAP operation selector">
        {olapOperations.map((item) => <button type="button" key={item} className={selected === item ? "is-active" : ""} onClick={() => choose(item)} aria-pressed={selected === item}>{item.replace("drilldown", "drill-down").replace("rollup", "roll-up")}</button>)}
      </div>
      <div className="olap-cube__body">
        <div className="olap-cube__input"><span>{copy.input}</span><strong>Facts + dimensions</strong></div>
        <div className={`olap-cube__matrix olap-cube__matrix--${selected}`} key={selected} aria-hidden="true">
          {Array.from({ length: 16 }, (_, index) => <i key={index} style={{ "--cell-index": index } as React.CSSProperties}><span>{index + 1}</span></i>)}
        </div>
        <div className="olap-cube__output"><span>{copy.output}</span><strong>{copy.note}</strong></div>
      </div>
      <small className="olap-cube__boundary">EXPLANATORY SCHEMATIC · EXECUTED ROWS REMAIN IN THE RESULT TABLE</small>
    </div>
  );
}
