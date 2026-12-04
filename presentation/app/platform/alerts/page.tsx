"use client";

import { BellRing, Check, CheckCheck, Clock3, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { usePlatform } from "@/components/platform/platform-provider";
import { DemoNotice, MetricCard, PlatformPageHeader, StatusPill } from "@/components/platform/platform-ui";
import { formatDateTime, formatNumber } from "@/components/platform/platform-utils";
import type { AlertStatus } from "@/content/platform";

export default function AlertsPage() {
  const { alerts, sites, acknowledgeAlert, resolveAlert, role, mode } = usePlatform();
  const [filter, setFilter] = useState<"ALL" | AlertStatus>("ALL");
  const filteredAlerts = alerts.filter((alert) => filter === "ALL" || alert.status === filter);
  const open = alerts.filter((alert) => alert.status === "OPEN").length;
  const acknowledged = alerts.filter((alert) => alert.status === "ACKNOWLEDGED").length;
  const resolved = alerts.filter((alert) => alert.status === "RESOLVED").length;

  return (
    <>
      <PlatformPageHeader
        eyebrow="OPERATIONS / ALERT LIFECYCLE"
        title="Alerts"
        description="From threshold detection to acknowledgement and resolution, with every transition visible."
        actions={<span className="platform-role-badge">{role === "ADMIN" ? "ADMIN WORKSPACE" : "CAIRO OPERATOR"}</span>}
      />
      <DemoNotice>
        {mode === "LIVE" ? <><strong>PERSISTED LIFECYCLE:</strong> Acknowledge and Resolve call the authenticated Spring Boot API, enforce site authorization and valid transitions, and commit to PostgreSQL. Reload to verify persistence.</> : <>Alert actions update this browser workspace and enforce OPEN → ACKNOWLEDGED → RESOLVED (direct OPEN → RESOLVED is also allowed). Changes are not persisted to the Java backend.</>}
      </DemoNotice>

      <div className="platform-metrics-grid platform-metrics-grid--three">
        <MetricCard label="Open" value={String(open).padStart(2, "0")} detail="New alerts requiring review" icon={BellRing} tone={open ? "warning" : "default"} />
        <MetricCard label="Acknowledged" value={String(acknowledged).padStart(2, "0")} detail="Owned by an operator, not yet resolved" icon={Clock3} />
        <MetricCard label="Resolved" value={String(resolved).padStart(2, "0")} detail="Terminal lifecycle state" icon={CheckCheck} tone="mint" />
      </div>

      <div className="alert-filter-tabs" role="group" aria-label="Filter alerts by status">
        {(["ALL", "OPEN", "ACKNOWLEDGED", "RESOLVED"] as const).map((status) => (
          <button type="button" key={status} className={filter === status ? "is-active" : ""} onClick={() => setFilter(status)} aria-pressed={filter === status}>
            {status === "ALL" ? "All alerts" : status.toLowerCase()}
            <span>{status === "ALL" ? alerts.length : alerts.filter((alert) => alert.status === status).length}</span>
          </button>
        ))}
      </div>

      <div className="alert-workspace-list">
        {filteredAlerts.map((alert) => {
          const site = sites.find((item) => item.id === alert.siteId);
          return (
            <article className="alert-card" key={alert.id}>
              <div className="alert-card__severity"><ShieldAlert size={21} aria-hidden="true" /><span>{alert.severity}</span></div>
              <div className="alert-card__body">
                <div className="alert-card__titleline">
                  <div><code>{alert.code}</code><StatusPill status={alert.status} /></div>
                  <time>{formatDateTime(alert.createdAt)} UTC</time>
                </div>
                <h2>Meter {alert.meterId} crossed the consumption threshold</h2>
                <p>{alert.message}</p>
                <div className="alert-card__context">
                  <span><strong>{formatNumber(alert.measuredKwh, Math.abs(alert.measuredKwh) < 1 ? 4 : 2)} kWh</strong>Measured</span>
                  <span><strong>{formatNumber(alert.thresholdKwh, Math.abs(alert.thresholdKwh) < 1 ? 4 : 2)} kWh</strong>Threshold</span>
                  <span><strong>{site?.shortName}</strong>{alert.ruleCode.replaceAll("_", " ")}</span>
                </div>
                <div className="alert-lifecycle" aria-label={`Alert state: ${alert.status}`}>
                  {(["OPEN", "ACKNOWLEDGED", "RESOLVED"] as const).map((state, index) => {
                    const stateIndex = ["OPEN", "ACKNOWLEDGED", "RESOLVED"].indexOf(alert.status);
                    const currentIndex = ["OPEN", "ACKNOWLEDGED", "RESOLVED"].indexOf(state);
                    return (
                      <div className={currentIndex <= stateIndex ? "is-reached" : ""} key={state}>
                        <span>{currentIndex < stateIndex ? <Check size={11} /> : index + 1}</span>
                        <small>{state}</small>
                      </div>
                    );
                  })}
                </div>
                {alert.resolutionNote && <p className="alert-resolution">Resolution: {alert.resolutionNote}</p>}
              </div>
              <div className="alert-card__actions">
                {alert.status === "OPEN" && (
                  <button className="platform-button platform-button--secondary" type="button" onClick={() => acknowledgeAlert(alert.id)} aria-label={`Acknowledge ${alert.code}`}>
                    <Check size={15} aria-hidden="true" />Acknowledge
                  </button>
                )}
                {alert.status !== "RESOLVED" && (
                  <button className="platform-button platform-button--primary" type="button" onClick={() => resolveAlert(alert.id)} aria-label={`Resolve ${alert.code}`}>
                    <CheckCheck size={15} aria-hidden="true" />Resolve
                  </button>
                )}
                {alert.status === "RESOLVED" && <span className="alert-closed"><CheckCheck size={15} />Lifecycle complete</span>}
              </div>
            </article>
          );
        })}
        {filteredAlerts.length === 0 && <div className="platform-empty platform-empty--panel"><CheckCheck size={24} /><p>No {filter.toLowerCase()} alerts in this scope.</p></div>}
      </div>
    </>
  );
}
