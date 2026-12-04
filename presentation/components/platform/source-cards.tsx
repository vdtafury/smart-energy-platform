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
              {source.mode === "BATCH" ? "BATCH READY" : source.measurementOrigin === "MEASURED_ARCHIVE" ? "ARCHIVE REPLAY" : isStreaming ? (live ? "LIVE API" : "STREAMING") : "PAUSED"}
            </span>
          </div>
          <div className="source-card__origin">
            <span>{source.measurementOrigin === "MEASURED_ARCHIVE" ? "REAL MEASUREMENTS · ARCHIVE REPLAY" : "SYNTHETIC SOURCE"}</span>
            {source.licenseName && <span>{source.licenseName}</span>}
          </div>
          <h3>{source.name}</h3>
          <p>{source.description}</p>
          {source.archivePeriod && <p className="source-card__archive"><strong>Observed:</strong> {source.archivePeriod}<br /><strong>Source clock:</strong> {source.sourceTimezone}</p>}
          {source.derivationNote && <details><summary>Measurement & derivation notes</summary><p>{source.derivationNote}</p></details>}
          {source.provenanceUrl && <a className="source-card__provenance" href={source.provenanceUrl} target="_blank" rel="noreferrer">Official dataset & attribution ↗</a>}
          <div className="source-card__meta">
            <span><Server size={12} aria-hidden="true" />{source.protocol}</span>
            <code>{source.sourceField}</code>
          </div>
        </article>
      ))}
    </div>
  );
}
