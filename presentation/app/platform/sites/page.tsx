"use client";

import { Building2, Cpu, GitBranch, MapPin, Radio, Search } from "lucide-react";
import { useState } from "react";
import { usePlatform } from "@/components/platform/platform-provider";
import { DemoNotice, MetricCard, Panel, PlatformPageHeader, StatusPill } from "@/components/platform/platform-ui";

export default function SitesPage() {
  const { sites, meters, sources, role, mode } = usePlatform();
  const [query, setQuery] = useState("");
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredSites = sites.filter((site) => (
    `${site.name} ${site.code} ${site.city}`.toLowerCase().includes(normalizedQuery)
  ));
  const activeSite = sites.find((site) => site.id === selectedSiteId) ?? filteredSites[0] ?? sites[0];
  const activeMeters = activeSite ? meters.filter((meter) => meter.siteId === activeSite.id) : [];

  return (
    <>
      <PlatformPageHeader
        eyebrow="OPERATIONS / SITE REGISTRY"
        title="Sites & assets"
        description="A site-scoped view of the operational hierarchy: Site → Equipment → Smart Meter."
        actions={<span className="platform-role-badge">{role === "ADMIN" ? "ALL SITES" : "ASSIGNED SITE ONLY"}</span>}
      />
      <DemoNotice>
        {mode === "LIVE" ? <><strong>AUTHORIZED LIVE REGISTRY:</strong> sites, equipment, and meters come from the operational database. Spring Security filters the response by the authenticated user; this is not browser Role Preview.</> : <>The registry mirrors the canonical synthetic sites and meters in the repository. Role Preview changes visible data in the browser; it is not a substitute for the backend security integration test.</>}
      </DemoNotice>

      <div className="platform-metrics-grid">
        <MetricCard label="Visible sites" value={String(sites.length).padStart(2, "0")} detail={role === "ADMIN" ? "All operational regions" : "Cairo assignment only"} icon={Building2} tone="mint" />
        <MetricCard label="Equipment units" value={String(sites.reduce((sum, site) => sum + site.equipmentCount, 0)).padStart(2, "0")} detail="Industrial assets and archived residential circuits" icon={Cpu} />
        <MetricCard label="Smart meters" value={String(meters.length).padStart(2, "0")} detail={`${meters.filter((meter) => meter.id >= 200).length} real-archive meters plus labelled synthetic assets`} icon={Radio} />
        <MetricCard label="Connected adapters" value={String(sources.length).padStart(2, "0")} detail={`${sources.filter((source) => source.mode === "STREAM").length} streaming plus ${sources.filter((source) => source.mode === "BATCH").length} batch source`} icon={GitBranch} />
      </div>

      <Panel title="Operational sites" eyebrow="SELECT A SITE TO INSPECT ITS ASSETS" action={(
        <label className="platform-search">
          <Search size={15} aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search site or city" aria-label="Search sites" />
        </label>
      )}>
        <div className="site-card-grid">
          {filteredSites.map((site) => {
            const source = sources.find((item) => item.siteIds.includes(site.id) && item.mode === "STREAM");
            const selected = activeSite?.id === site.id;
            return (
              <button className={`site-card${selected ? " is-selected" : ""}`} type="button" key={site.id} onClick={() => setSelectedSiteId(site.id)} aria-pressed={selected}>
                <div className="site-card__topline"><code>{site.code}</code><MapPin size={16} aria-hidden="true" /></div>
                <h3>{site.name}</h3>
                <p>{site.city} · {site.region}</p>
                <div className="site-card__stats">
                  <span><strong>{site.equipmentCount}</strong>Equipment</span>
                  <span><strong>{site.meterCount}</strong>Meters</span>
                </div>
                <div className="site-card__source"><i className="is-live" />{source?.shortName ?? "Batch source"}{source?.measurementOrigin === "MEASURED_ARCHIVE" ? " · real archive" : ""}</div>
              </button>
            );
          })}
        </div>
        {filteredSites.length === 0 && <p className="platform-empty">No sites match “{query}”.</p>}
      </Panel>

      {activeSite && (
        <Panel title={`${activeSite.shortName} asset registry`} eyebrow={`${activeSite.code} · ${activeMeters.length} METERS`}>
          <div className="platform-table-wrap">
            <table className="platform-table platform-table--assets">
              <thead><tr><th>Meter</th><th>Equipment</th><th>Type</th><th>Rated power</th><th>Source adapter</th><th>Status</th></tr></thead>
              <tbody>
                {activeMeters.map((meter) => (
                  <tr key={meter.id}>
                    <td><code>MTR-{meter.id}</code></td>
                    <td><strong>{meter.equipmentName}</strong><small>{meter.equipmentCode}</small></td>
                    <td>{meter.equipmentType}</td>
                    <td>{meter.ratedKw > 0 ? `${meter.ratedKw} kW` : "Not published"}</td>
                    <td>{sources.find((source) => source.id === meter.sourceId)?.shortName}</td>
                    <td><StatusPill status="ACTIVE" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </>
  );
}
