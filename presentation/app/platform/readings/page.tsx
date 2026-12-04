"use client";

import { Download, Pause, Play, RadioTower, RotateCw, ShieldCheck } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useMemo, useState } from "react";
import { usePlatform } from "@/components/platform/platform-provider";
import { DemoNotice, Panel, PlatformPageHeader, StatusPill } from "@/components/platform/platform-ui";
import { downloadTextFile, formatNumber, formatTime } from "@/components/platform/platform-utils";
import { SourceCards } from "@/components/platform/source-cards";
import { readingsToCsv, type ReadingStatus } from "@/content/platform";

export default function ReadingsPage() {
  const { readings, sources, isStreaming, toggleStreaming, speed, setSpeed, mode, connectionState } = usePlatform();
  const isLive = mode === "LIVE";
  const [sourceFilter, setSourceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ReadingStatus>("ALL");
  const reduceMotion = useReducedMotion();

  const filteredReadings = useMemo(() => readings.filter((reading) => (
    (sourceFilter === "all" || reading.sourceId === sourceFilter)
    && (statusFilter === "ALL" || reading.status === statusFilter)
  )), [readings, sourceFilter, statusFilter]);

  const accepted = readings.filter((reading) => reading.status === "ACCEPTED").length;
  const duplicates = readings.filter((reading) => reading.status === "DUPLICATE_IGNORED").length;
  const rejected = readings.filter((reading) => reading.status === "REJECTED").length;

  const exportReadings = () => {
    downloadTextFile("smart-energy-normalized-readings.csv", readingsToCsv(filteredReadings));
  };

  return (
    <>
      <PlatformPageHeader
        eyebrow="OPERATIONS / MULTI-SOURCE TELEMETRY"
        title="Live readings"
        description="Different sites, protocols, and source field names—normalized into one observable stream."
        actions={(
          <button className="platform-button platform-button--secondary" type="button" onClick={exportReadings}>
            <Download size={15} aria-hidden="true" />Export CSV
          </button>
        )}
      />
      <DemoNotice>
        {isLive ? <><strong>LIVE API · MIXED MEASUREMENT ORIGINS:</strong> archived real meter readings and labelled synthetic Egyptian events use authenticated HTTP → Spring Boot → PostgreSQL → post-commit SSE. “Live” describes application transport, not present-day physical-meter connectivity; source cards identify each origin and observation period.</> : <><strong>SIMULATED STREAM:</strong> every 2.6 seconds represents an accelerated 15-minute reading cycle. Adapters and online connectivity are simulated locally; no external data is being fetched.</>}
      </DemoNotice>

      <section className="stream-control-bar" aria-label="Streaming controls">
        <div className="stream-control-bar__status">
          <span className={`stream-pulse${isStreaming ? " is-live" : ""}`}><RadioTower size={18} aria-hidden="true" /></span>
          <div><strong>{isLive
            ? !isStreaming ? "Live display is paused"
              : connectionState === "CONNECTED" ? "Live SSE feed is running"
                : connectionState === "POLLING" ? "Polling fallback is running"
                  : "Live feed is reconnecting"
            : isStreaming ? "Stream is running" : "Stream is paused"}</strong><small>{readings.length} normalized events in the visible workspace</small></div>
        </div>
        <div className="stream-control-bar__counters" aria-live="polite">
          <span><strong>{accepted}</strong>Accepted</span>
          <span><strong>{duplicates}</strong>Duplicates ignored</span>
          <span><strong>{rejected}</strong>Rejected</span>
        </div>
        <div className="stream-control-bar__actions">
          <label>{isLive ? "Producer rate" : "Speed"}
            <select value={speed} onChange={(event) => setSpeed(Number(event.target.value) as 1 | 2 | 4)} disabled={isLive} title={isLive ? "Live event timing is controlled by the external producers, not the display" : undefined}>
              <option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option>
            </select>
          </label>
          <button
            className={`platform-button ${isStreaming ? "platform-button--secondary" : "platform-button--primary"}`}
            type="button"
            onClick={toggleStreaming}
            disabled={!isLive && Boolean(reduceMotion)}
            title={!isLive && reduceMotion ? "Automatic streaming is disabled by your reduced-motion preference" : isLive ? "Pause only the display subscription; producers and database ingestion continue" : undefined}
          >
            {isStreaming ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {isLive ? (isStreaming ? "Pause display" : "Resume live feed") : isStreaming ? "Pause stream" : "Resume stream"}
          </button>
        </div>
      </section>

      <SourceCards sources={sources} isStreaming={isStreaming} live={isLive} />

      <Panel title="Normalized event stream" eyebrow="UTC · NEWEST FIRST" action={<span className="panel-period"><RotateCw size={12} aria-hidden="true" />{isLive ? (!isStreaming ? "DISPLAY PAUSED" : connectionState === "POLLING" ? "POLLING · 15S FALLBACK" : connectionState === "CONNECTED" ? "SSE · POST-COMMIT" : "SSE · RECONNECTING") : isStreaming ? "AUTO-UPDATING" : "UPDATE PAUSED"}</span>}>
        <div className="reading-filters">
          <label>Source
            <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
              <option value="all">All visible sources</option>
              {sources.map((source) => <option value={source.id} key={source.id}>{source.shortName} · {source.mode}</option>)}
            </select>
          </label>
          <label>Processing result
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "ALL" | ReadingStatus)}>
              <option value="ALL">All results</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="DUPLICATE_IGNORED">Duplicate ignored</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </label>
          <span><ShieldCheck size={14} aria-hidden="true" />Negative measurements rejected · natural-key retries ignored</span>
        </div>
        <div className="platform-table-wrap">
          <table className="platform-table platform-table--stream">
            <thead><tr><th>Time (UTC)</th><th>Source event</th><th>Meter</th><th>Energy</th><th>Power</th><th>Current</th><th>Result</th></tr></thead>
            <tbody>
              {filteredReadings.slice(0, 16).map((reading, index) => (
                <tr key={reading.id} className={index === 0 && isStreaming ? "is-latest" : ""}>
                  <td>{formatTime(reading.timestamp)}</td>
                  <td><strong>{sources.find((source) => source.id === reading.sourceId)?.shortName}</strong><small>{reading.sourceEventId}</small></td>
                  <td><code>MTR-{reading.meterId}</code></td>
                  <td className={reading.energyKwh > 18 && reading.status === "ACCEPTED" ? "reading-value--alert" : ""}>{formatNumber(reading.energyKwh, Math.abs(reading.energyKwh) < 1 ? 4 : 2)} kWh</td>
                  <td>{reading.powerW == null ? <span title="This source did not measure power">— not measured</span> : `${formatNumber(reading.powerW / 1000, 3)} kW`}</td>
                  <td>{reading.currentA == null ? <span title="This source did not measure current">—</span> : `${formatNumber(reading.currentA, 2)} A`}</td>
                  <td><StatusPill status={reading.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredReadings.length === 0 && <p className="platform-empty">{isLive ? "No durable events match these filters. Start an authorized source producer to ingest telemetry." : "No events match these filters. Batch sources do not emit into the live simulator."}</p>}
        </div>
        <div className="table-footer"><span>Showing {Math.min(filteredReadings.length, 16)} of {filteredReadings.length} matching events</span><span>{isLive ? "Latest 80 durable events · survives reload" : "Display capped at 80 events · resets on reload"}</span></div>
      </Panel>
    </>
  );
}
