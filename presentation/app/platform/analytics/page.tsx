"use client";

import { ArrowDownRight, ArrowUpRight, Coins, Download, Leaf, SunMedium, Zap } from "lucide-react";
import { EnergyChart } from "@/components/platform/energy-chart";
import { usePlatform } from "@/components/platform/platform-provider";
import { DemoNotice, MetricCard, Panel, PlatformPageHeader } from "@/components/platform/platform-ui";
import { acceptedReadings, downloadTextFile, formatNumber } from "@/components/platform/platform-utils";
import { hourlyLoadProfile, readingsToCsv, type DemoReading } from "@/content/platform";

const PEAK_RATE = 3.25;
const OFF_PEAK_RATE = 1.85;

function isPeak(reading: DemoReading) {
  const hour = new Date(reading.timestamp).getUTCHours();
  return hour >= 12 && hour <= 21;
}

function readingCost(reading: DemoReading) {
  // Only Egyptian synthetic sites have an approved illustrative EGP schedule.
  return reading.siteId <= 3 ? reading.energyKwh * (isPeak(reading) ? PEAK_RATE : OFF_PEAK_RATE) : null;
}

export default function AnalyticsPage() {
  const { readings, sites, meters, sources, mode } = usePlatform();
  const accepted = acceptedReadings(readings);
  const energy = accepted.reduce((sum, reading) => sum + reading.energyKwh, 0);
  const tariffed = accepted.filter((reading) => reading.siteId <= 3);
  const tariffedEnergy = tariffed.reduce((sum, reading) => sum + reading.energyKwh, 0);
  const cost = tariffed.reduce((sum, reading) => sum + (readingCost(reading) ?? 0), 0);
  const peakEnergy = tariffed.filter(isPeak).reduce((sum, reading) => sum + reading.energyKwh, 0);
  const offPeakEnergy = tariffedEnergy - peakEnergy;
  const peakShare = tariffedEnergy ? (peakEnergy / tariffedEnergy) * 100 : 0;
  const averageRate = tariffedEnergy ? cost / tariffedEnergy : 0;

  const siteRows = sites.map((site) => {
    const siteReadings = accepted.filter((reading) => reading.siteId === site.id);
    return {
      ...site,
      energy: siteReadings.reduce((sum, reading) => sum + reading.energyKwh, 0),
      cost: site.id <= 3 ? siteReadings.reduce((sum, reading) => sum + (readingCost(reading) ?? 0), 0) : null,
    };
  });
  const maxSiteEnergy = Math.max(...siteRows.map((site) => site.energy), 1);

  const equipmentRows = meters.map((meter) => {
    const meterReadings = accepted.filter((reading) => reading.meterId === meter.id);
    return {
      ...meter,
      energy: meterReadings.reduce((sum, reading) => sum + reading.energyKwh, 0),
      cost: meter.siteId <= 3 ? meterReadings.reduce((sum, reading) => sum + (readingCost(reading) ?? 0), 0) : null,
    };
  }).sort((a, b) => b.energy - a.energy).slice(0, 6);

  const sourceRows = sources.map((source) => ({
    ...source,
    energy: accepted.filter((reading) => reading.sourceId === source.id).reduce((sum, reading) => sum + reading.energyKwh, 0),
  })).filter((source) => source.energy > 0);

  return (
    <>
      <PlatformPageHeader
        eyebrow="ANALYTICS / CONSUMPTION & COST"
        title="Energy analytics"
        description="Operational events translated into comparable consumption, tariff, site, and equipment insights."
        actions={(
          <button className="platform-button platform-button--secondary" type="button" onClick={() => downloadTextFile("smart-energy-analytics-source.csv", readingsToCsv(accepted))}>
            <Download size={15} aria-hidden="true" />Export source data
          </button>
        )}
      />
      <DemoNotice>
        {mode === "LIVE" ? <><strong>LIVE OPERATIONAL WINDOW:</strong> KPIs use accepted PostgreSQL events; duplicates and rejected attempts are excluded. Energy includes real archive replay and synthetic sources. EGP cost and tariff mix cover Egyptian synthetic sites only—foreign archived consumption is never assigned an invented price.</> : <>KPIs below are calculated from accepted events currently visible in the demo. Tariffs use the canonical synthetic schedule: peak 12:00–21:59 UTC at 3.25 EGP/kWh; otherwise 1.85 EGP/kWh.</>}
      </DemoNotice>

      <div className="platform-metrics-grid">
        <MetricCard label="Analyzed energy" value={formatNumber(energy)} unit="kWh" detail={`${accepted.length} accepted readings · current visible scope`} icon={Zap} tone="mint" />
        <MetricCard label="Estimated Egyptian cost" value={formatNumber(cost, 2)} unit="EGP" detail={`${formatNumber(averageRate, 2)} EGP/kWh · synthetic sites only`} icon={Coins} />
        <MetricCard label="Peak-period energy" value={formatNumber(peakEnergy)} unit="kWh" detail={`${formatNumber(peakShare)}% of analyzed consumption`} icon={SunMedium} tone="warning" />
        <MetricCard label="Off-peak energy" value={formatNumber(offPeakEnergy)} unit="kWh" detail={`${formatNumber(100 - peakShare)}% outside the peak tariff window`} icon={Leaf} />
      </div>

      <div className="platform-dashboard-grid">
        <Panel title="Hourly load profile" eyebrow="ILLUSTRATIVE 24-HOUR SNAPSHOT · kW" className="platform-panel--wide">
          <EnergyChart data={hourlyLoadProfile} ariaLabel="Illustrative hourly energy load profile" />
          <div className="analytics-peak-note"><ArrowUpRight size={15} /><span>Peak analysis highlights the 14:00 UTC operating window for investigation.</span></div>
        </Panel>

        <Panel title="Egyptian tariff mix" eyebrow="SYNTHETIC SITES ONLY">
          <div className="tariff-visual">
            <div className="tariff-donut" style={{ background: `conic-gradient(#9cf6cf 0 ${peakShare}%, #34463f ${peakShare}% 100%)` }}>
              <div><strong>{formatNumber(peakShare)}%</strong><span>Peak</span></div>
            </div>
            <div className="tariff-legend">
              <div><i className="is-peak" /><p><strong>Peak</strong><span>{formatNumber(peakEnergy)} kWh · 3.25 EGP</span></p></div>
              <div><i /><p><strong>Off-peak</strong><span>{formatNumber(offPeakEnergy)} kWh · 1.85 EGP</span></p></div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="platform-dashboard-grid platform-dashboard-grid--secondary">
        <Panel title="Site comparison" eyebrow="ENERGY & ESTIMATED COST" className="platform-panel--wide">
          <div className="analytics-site-list">
            {siteRows.map((site) => (
              <div key={site.id}>
                <p><strong>{site.shortName}</strong><span>{site.city}</span></p>
                <div className="site-energy-bar"><span style={{ width: `${Math.max((site.energy / maxSiteEnergy) * 100, 2)}%` }} /></div>
                <p className="analytics-site-value"><strong>{formatNumber(site.energy)} kWh</strong><span>{site.cost == null ? "Cost not estimated" : `${formatNumber(site.cost, 2)} EGP`}</span></p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Source contribution" eyebrow="NORMALIZED BY ADAPTER">
          <div className="source-contribution-list">
            {sourceRows.map((source) => (
              <div key={source.id}><span>{source.shortName}<small>{source.protocol}</small></span><strong>{formatNumber(source.energy)} kWh</strong></div>
            ))}
          </div>
          <p className="analytics-method-note"><ArrowDownRight size={14} />Different source field names become one analytical measure: energyKwh.</p>
        </Panel>
      </div>

      <Panel title="Highest-consuming equipment" eyebrow={`${mode === "LIVE" ? "CURRENT LIVE SNAPSHOT" : "CURRENT DEMO WINDOW"} · ACCEPTED READINGS`}>
        <div className="platform-table-wrap">
          <table className="platform-table">
            <thead><tr><th>Rank</th><th>Equipment</th><th>Site</th><th>Meter</th><th>Energy</th><th>Estimated cost</th></tr></thead>
            <tbody>
              {equipmentRows.map((equipment, index) => (
                <tr key={equipment.id}>
                  <td><span className="equipment-rank">{String(index + 1).padStart(2, "0")}</span></td>
                  <td><strong>{equipment.equipmentName}</strong><small>{equipment.equipmentType}</small></td>
                  <td>{sites.find((site) => site.id === equipment.siteId)?.shortName}</td>
                  <td><code>MTR-{equipment.id}</code></td>
                  <td>{formatNumber(equipment.energy)} kWh</td>
                  <td>{equipment.cost == null ? "Not estimated" : `${formatNumber(equipment.cost, 2)} EGP`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
