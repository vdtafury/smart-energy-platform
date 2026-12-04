"use client";

import { BookOpenCheck, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { dwLectureMappings } from "@/content/data-warehouse";
import { DwStatusBadge } from "@/components/dw/dw-ui";

export function LectureEvidenceExplorer() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const filtered = dwLectureMappings.filter((item) => {
    const matchesQuery = `${item.ids} ${item.concept} ${item.lecture} ${item.application} ${item.artifact}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (status === "ALL" || item.status === status);
  });

  function reset() {
    setQuery("");
    setStatus("ALL");
  }

  return (
    <div className="dw-lecture-explorer">
      <div className="dw-lecture-explorer__controls">
        <label className="dw-lecture-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search concept, lecture, or artifact…" aria-label="Search DW lecture evidence" /></label>
        <select className="dw-select" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter evidence status"><option value="ALL">All statuses</option><option value="VERIFIED">Verified execution</option><option value="IMPLEMENTED">Implemented design</option><option value="OPTIONAL">Optional / not implemented</option></select>
        <button className="dw-button dw-button--secondary dw-button--small" onClick={reset}><RotateCcw size={13} />Reset</button>
      </div>
      <div className="dw-lecture-explorer__count"><BookOpenCheck size={14} /><span>{filtered.length} of {dwLectureMappings.length} concept mappings visible</span></div>
      <div className="dw-lecture-list">
        {filtered.map((item) => <article key={item.ids}>
          <div className="dw-lecture-list__heading"><div><code>{item.ids}</code><h3>{item.concept}</h3></div><DwStatusBadge status={item.status} /></div>
          <div className="dw-lecture-list__lecture"><span>VERIFIED COURSE REFERENCE</span><p>{item.lecture}</p></div>
          <div className="dw-lecture-list__application"><span>SMART ENERGY APPLICATION</span><p>{item.application}</p></div>
          <div className="dw-lecture-list__footer"><div><span>ARTIFACT</span><code>{item.artifact}</code></div><div><span>EVIDENCE</span><p>{item.evidence}</p></div><Link className="dw-button dw-button--secondary dw-button--small" href={`/data-warehouse/${item.chapterSlug}`}>Open chapter</Link></div>
        </article>)}
        {filtered.length === 0 && <div className="dw-lecture-list__empty"><Search size={22} /><h3>No mapping matches this filter.</h3><button className="dw-button dw-button--secondary dw-button--small" onClick={reset}>Reset search and status</button></div>}
      </div>
    </div>
  );
}
