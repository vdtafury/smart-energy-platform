import { ArrowDownToLine, Radio, Server } from "lucide-react";
import type { DemoSource } from "@/content/platform";

export function SourceCards({ sources, isStreaming, live = false }: { sources: DemoSource[]; isStreaming: boolean; live?: boolean }) {
  return (
    <div className="source-card-grid">
      {sources.map((source) => (
        <article className="source-card" key={source.id}>
          <div className="source-card__topline">
            <span className="source-card__icon" aria-hidden="true">
              {source.mode === "STREAM" ? <Radio size={17} /> : <ArrowDownToLine size={17} />}
            </span>
            <span className={`source-state${source.mode === "STREAM" && isStreaming ? " is-live" : ""}`}>
              <i />
              {source.mode === "BATCH" ? "BATCH READY" : isStreaming ? (live ? "LIVE API" : "STREAMING") : "PAUSED"}
            </span>
          </div>
          <h3>{source.name}</h3>
          <p>{source.description}</p>
          <div className="source-card__meta">
            <span><Server size={12} aria-hidden="true" />{source.protocol}</span>
            <code>{source.sourceField}</code>
          </div>
        </article>
      ))}
    </div>
  );
}
