"use client";

import {
  Activity,
  ArrowRight,
  BellRing,
  DatabaseZap,
  Gauge,
  RadioTower,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { EnergyChart } from "@/components/platform/energy-chart";
import { usePlatform } from "@/components/platform/platform-provider";
import {
  DemoNotice,
  MetricCard,
  Panel,
  PlatformPageHeader,
  StatusPill,
} from "@/components/platform/platform-ui";
import { acceptedReadings, formatNumber, formatTime } from "@/components/platform/platform-utils";
import { hourlyLoadProfile } from "@/content/platform";

export default function PlatformOverviewPage() {
  const { readings, alerts, sites, sources, isStreaming, mode } = usePlatform();
  const accepted = acceptedReadings(readings);
  const latestByMeter = new Map<number, (typeof accepted)[number]>();
  for (const reading of accepted) {
    if (!latestByMeter.has(reading.meterId)) latestByMeter.set(reading.meterId, reading);
  }
  const measuredPowerReadings = [...latestByMeter.values()].filter((reading) => reading.powerW != null);
  const currentLoad = measuredPowerReadings.reduce((sum, reading) => sum + (reading.powerW ?? 0) / 1000, 0);
  const realSources = sources.filter((source) => source.measurementOrigin === "MEASURED_ARCHIVE").length;
  const windowEnergy = accepted.reduce((sum, reading) => sum + reading.energyKwh, 0);
  const quality = readings.length ? (accepted.length / readings.length) * 100 : 100;
  const openAlerts = alerts.filter((alert) => alert.status === "OPEN");
  const streamingSources = sources.filter((source) => source.mode === "STREAM");
  const siteEnergy = sites.map((site) => ({
    ...site,
    value: accepted.filter((reading) => reading.siteId === site.id).reduce((sum, reading) => sum + reading.energyKwh, 0),
  }));
  const maxSiteEnergy = Math.max(...siteEnergy.map((site) => site.value), 1);

  return (
    <>
      <PlatformPageHeader
        eyebrow="OPERATIONS / OVERVIEW"
        title="Good afternoon, operations."
        description="One operational view across every connected site, source, meter, and active alert."
        actions={(
          <Link className="platform-button platform-button--primary" href="/platform/readings">
            <RadioTower size={16} aria-hidden="true" />Open live stream<ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      />
      <DemoNotice>
        {mode === "LIVE" ? <><strong>LIVE API · {realSources} REAL-ARCHIVE SOURCES:</strong> measured historical readings stream through the same authenticated operational pipeline as the labelled Egyptian synthetic sources. Original timestamps and geography are retained; archive replay is not a live utility connection. The hourly profile remains illustrative.</> : <>Interactive product workspace powered by deterministic synthetic telemetry. Streaming and role changes are functional in the browser; no live backend or external online service is connected.</>}
      </DemoNotice>

      <div className="platform-metrics-grid">
        <MetricCard label="Current meter load" value={formatNumber(currentLoad)} unit="kW" detail={`${measuredPowerReadings.length} of ${latestByMeter.size} reporting meters include measured/derived power`} icon={Gauge} tone="mint" />
        <MetricCard label={mode === "LIVE" ? "Energy in live snapshot" : "Energy in demo window"} value={formatNumber(windowEnergy)} unit="kWh" detail="Accepted readings only; retries excluded" icon={Zap} />
        <MetricCard label="Open alerts" value={String(openAlerts.length).padStart(2, "0")} detail={`${alerts.filter((alert) => alert.status === "ACKNOWLEDGED").length} acknowledged and awaiting resolution`} icon={BellRing} tone={openAlerts.length ? "warning" : "default"} />
        <MetricCard label="Accepted event rate" value={`${formatNumber(quality)}%`} detail={`${readings.length - accepted.length} duplicates or rejected events visible`} icon={ShieldCheck} />
      </div>

      <div className="platform-dashboard-grid">
        <Panel title="Aggregate load profile" eyebrow="SYNTHETIC ANALYTICAL SNAPSHOT · kW" className="platform-panel--wide" action={<span className="panel-period">24 HOURS · UTC</span>}>
          <EnergyChart data={hourlyLoadProfile} ariaLabel="Synthetic aggregate load profile over 24 hours" />
          <div className="chart-insight">
            <Activity size={15} aria-hidden="true" />
            <p><strong>Peak window at 14:00 UTC.</strong> The visual is an illustrative analytical snapshot, separate from the {mode === "LIVE" ? "persisted telemetry stream" : "live event simulator"}.</p>
          </div>
        </Panel>

        <Panel title="Needs attention" eyebrow="ALERT QUEUE" action={<Link className="panel-link" href="/platform/alerts">View all<ArrowRight size={13} /></Link>}>
          <div className="overview-alert-list">
            {alerts.slice(0, 4).map((alert) => {
              const site = sites.find((item) => item.id === alert.siteId);
              return (
                <Link href="/platform/alerts" className="overview-alert" key={alert.id}>
                  <span className={`severity-marker severity-marker--${alert.severity.toLowerCase()}`} />
                  <div>
                    <strong>Meter {alert.meterId} · {formatNumber(alert.measuredKwh, 2)} kWh</strong>
                    <span>{site?.shortName} · {formatTime(alert.createdAt)} UTC</span>
                  </div>
                  <StatusPill status={alert.status} />
                </Link>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="platform-dashboard-grid platform-dashboard-grid--secondary">
        <Panel title="Energy by site" eyebrow={mode === "LIVE" ? "ACCEPTED LIVE SNAPSHOT" : "ACCEPTED DEMO WINDOW"} className="platform-panel--wide">
          <div className="site-energy-list">
            {siteEnergy.map((site) => (
              <div className="site-energy-row" key={site.id}>
                <div><strong>{site.shortName}</strong><span>{site.meterCount} meters · {site.city}</span></div>
                <div className="site-energy-bar"><span style={{ width: `${Math.max((site.value / maxSiteEnergy) * 100, 3)}%` }} /></div>
                <strong>{formatNumber(site.value)} <small>kWh</small></strong>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Source health" eyebrow="MULTI-SOURCE INGESTION" action={<DatabaseZap size={18} aria-hidden="true" />}>
          <div className="source-health-list">
            {sources.map((source) => (
              <div key={source.id}>
                <span className={`source-health-dot${source.mode === "STREAM" && isStreaming ? " is-live" : ""}`} />
                <p><strong>{source.shortName}</strong><small>{source.protocol}</small></p>
                <span>{source.mode === "BATCH" ? "READY" : source.measurementOrigin === "MEASURED_ARCHIVE" ? "REPLAY" : isStreaming ? "LIVE" : "PAUSED"}</span>
              </div>
            ))}
          </div>
          <Link className="source-health-link" href="/platform/readings">Inspect {streamingSources.length} streaming sources<ArrowRight size={13} /></Link>
        </Panel>
      </div>

      <Panel title="Latest normalized events" eyebrow="ONE CANONICAL READING MODEL" action={<Link className="panel-link" href="/platform/readings">Full event log<ArrowRight size={13} /></Link>}>
        <div className="platform-table-wrap">
          <table className="platform-table">
            <thead><tr><th>Timestamp (UTC)</th><th>Source</th><th>Meter</th><th>Energy</th><th>Power</th><th>Status</th></tr></thead>
            <tbody>
              {readings.slice(0, 6).map((reading) => (
                <tr key={reading.id}>
                  <td>{formatTime(reading.timestamp)}</td>
                  <td>{sources.find((source) => source.id === reading.sourceId)?.shortName}</td>
                  <td><code>MTR-{reading.meterId}</code></td>
                  <td>{formatNumber(reading.energyKwh, Math.abs(reading.energyKwh) < 1 ? 4 : 2)} kWh</td>
                  <td>{reading.powerW == null ? "— not measured" : `${formatNumber(reading.powerW / 1000, 3)} kW`}</td>
                  <td><StatusPill status={reading.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
