"use client";

import { ArrowRight, Braces, CheckCircle2, FileSpreadsheet, RadioTower, RotateCcw, Server, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { dwSources } from "@/content/data-warehouse";

const sourceIcons = [Braces, RadioTower, FileSpreadsheet, Server];

export function SourceIntegrationExplorer() {
  const [selectedId, setSelectedId] = useState(dwSources[0].id);
  const [rawView, setRawView] = useState<"raw" | "canonical">("raw");
  const selected = dwSources.find((source) => source.id === selectedId) ?? dwSources[0];

  function reset() {
    setSelectedId(dwSources[0].id);
    setRawView("raw");
  }

  return (
    <div className="dw-source-explorer">
      <div className="dw-source-explorer__sources" role="tablist" aria-label="Select a source">
        {dwSources.map((source, index) => {
          const SourceIcon = sourceIcons[index % sourceIcons.length];
          return (
            <button key={source.id} role="tab" aria-selected={source.id === selected.id} className={source.id === selected.id ? "is-active" : ""} onClick={() => setSelectedId(source.id)}>
              <SourceIcon size={19} aria-hidden="true" />
              <span><small>{source.mode} · {source.location}{source.origin === "MEASURED_ARCHIVE" ? " · REAL ARCHIVE" : ""}</small><strong>{source.name}</strong><code>{source.id}</code></span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <div className="dw-source-explorer__mapping" role="tabpanel" aria-label={`${selected.name} field mapping`}>
        <div className="dw-source-explorer__heading">
          <div><span className={`dw-pill dw-pill--${selected.mode.toLowerCase()}`}>{selected.mode}</span><h3>{selected.transport}</h3><p>{selected.shape} · natural identity <code>{selected.identity}</code></p></div>
          <button className="dw-button dw-button--secondary dw-button--small" onClick={reset}><RotateCcw size={13} />Reset</button>
        </div>
        <div className="dw-segmented" aria-label="Field view">
          <button className={rawView === "raw" ? "is-active" : ""} onClick={() => setRawView("raw")}>Raw source fields</button>
          <button className={rawView === "canonical" ? "is-active" : ""} onClick={() => setRawView("canonical")}>Canonical contract</button>
        </div>
        <div className="dw-mapping-lines" key={`${selected.id}-${rawView}`}>
          {(rawView === "raw" ? selected.rawFields : selected.canonicalFields).map((field, index) => (
            <div key={field} className="dw-mapping-line">
              <code>{rawView === "raw" ? field : selected.rawFields[index]}</code>
              <span aria-hidden="true"><i /><ArrowRight size={14} /></span>
              <strong>{selected.canonicalFields[index]}</strong>
              <CheckCircle2 size={14} aria-label="Mapped" />
            </div>
          ))}
        </div>
        <div className="dw-source-explorer__note"><ShieldCheck size={17} /><p>{selected.note}</p></div>
      </div>
    </div>
  );
}
