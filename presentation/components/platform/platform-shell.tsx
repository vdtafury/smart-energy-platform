"use client";

import { WattlineMark } from "@/components/brand";
import {
  BellRing,
  Building2,
  ChartSpline,
  ChevronLeft,
  LayoutDashboard,
  Menu,
  RadioTower,
  RotateCcw,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { usePlatform } from "./platform-provider";
import { LiveConnectionControls } from "./live-connection-controls";
import { PlatformFlow } from "@/components/flow/platform-flow";

const navigation = [
  { href: "/platform", label: "Overview", icon: LayoutDashboard },
  { href: "/platform/sites", label: "Sites & assets", icon: Building2 },
  { href: "/platform/readings", label: "Live readings", icon: RadioTower },
  { href: "/platform/alerts", label: "Alerts", icon: BellRing },
  { href: "/platform/analytics", label: "Analytics", icon: ChartSpline },
];

export function PlatformShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { role, setRole, mode, connectionState, liveUser, liveError, isStreaming, alerts, resetDemo } = usePlatform();
  const isLive = mode === "LIVE";
  const openAlerts = alerts.filter((alert) => alert.status === "OPEN").length;

  return (
    <div className="platform-app">
      <a className="skip-link" href="#main-content">Skip to workspace</a>
      {mobileOpen && <button className="platform-sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`platform-sidebar${mobileOpen ? " is-open" : ""}`}>
        <div className="platform-sidebar__brand">
          <Link href="/" aria-label="Smart Energy Platform home">
            <WattlineMark />
            <div><strong>wattline</strong><small>Operations platform</small></div>
          </Link>
          <button className="platform-sidebar__close" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
            <X size={19} />
          </button>
        </div>

        <div className="platform-sidebar__context">
          <span>WORKSPACE</span>
          <strong>{role === "ADMIN" ? "Global + archive operations" : "Cairo operations"}</strong>
          <small><i className={isStreaming ? "is-live" : ""} />{isLive
            ? !isStreaming ? "Live display paused"
              : connectionState === "CONNECTED" ? "Live API · SSE connected"
                : connectionState === "POLLING" ? "Live API · polling fallback"
                  : "Live API reconnecting"
            : isStreaming ? "Simulation streaming" : "Simulation paused"}</small>
        </div>

        <nav className="platform-navigation" aria-label="Platform navigation">
          {navigation.map((item) => {
            const active = item.href === "/platform" ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                href={item.href}
                key={item.href}
                className={active ? "is-active" : ""}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} strokeWidth={1.55} aria-hidden="true" />
                <span>{item.label}</span>
                {item.href === "/platform/alerts" && openAlerts > 0 && <b>{openAlerts}</b>}
              </Link>
            );
          })}
        </nav>

        <div className="platform-sidebar__bottom">
          <button type="button" onClick={resetDemo}>
            <RotateCcw size={15} aria-hidden="true" />
            {isLive ? "Refresh live workspace" : "Reset demo workspace"}
          </button>
          <Link href="/"><ChevronLeft size={15} aria-hidden="true" />Experience home</Link>
          <p>{isLive ? <>LIVE API · REAL ARCHIVE + SYNTHETIC<br />PostgreSQL persisted · replay labelled</> : <>SYNTHETIC DATA<br />No live backend connection</>}</p>
        </div>
      </aside>

      <div className="platform-workspace">
        <header className="platform-topbar">
          <div className="platform-topbar__left">
            <button className="platform-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <span>CORE PRODUCT</span>
            <i />
            <strong>{isLive ? "Operational live workspace" : "Operational demo"}</strong>
          </div>
          <div className="platform-topbar__right">
            <span className={`demo-environment${isLive ? " is-live" : ""}`}><i />{isLive ? "PERSISTED LIVE MODE" : "DEMO ENVIRONMENT"}</span>
            {isLive ? (
              <span className="live-user-summary"><small>{liveUser?.role === "ADMIN" ? "Administrator" : "Site operator"}</small><strong>{liveUser?.username}</strong></span>
            ) : (
              <label className="role-selector">
                <span>Preview role</span>
                <select value={role} onChange={(event) => setRole(event.target.value as "ADMIN" | "SITE_USER")}>
                  <option value="ADMIN">Admin · all sites</option>
                  <option value="SITE_USER">Cairo operator · site 1</option>
                </select>
              </label>
            )}
            <LiveConnectionControls />
            <div className="platform-avatar" aria-label={isLive ? `Live user ${liveUser?.username}` : role === "ADMIN" ? "Demo admin" : "Cairo operator"}>
              {role === "ADMIN" ? "AD" : "CO"}
            </div>
          </div>
        </header>
        {isLive && liveError && <div className="platform-live-error" role="alert">{liveError}</div>}
        <main className="platform-content" id="main-content"><PlatformFlow />{children}</main>
      </div>
    </div>
  );
}
