"use client";

import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ALERT_THRESHOLD_KWH,
  createAlertFromEvent,
  createStreamEvent,
  type DemoAlert,
  type DemoMeter,
  type DemoReading,
  type DemoRole,
  type DemoSite,
  type DemoSource,
  demoMeters,
  demoSites,
  demoSources,
  initialAlerts,
  initialReadings,
  STREAM_START_TICK,
  transitionAlert,
} from "@/content/platform";
import {
  type ApiTelemetryEvent,
  fetchLiveAlerts,
  fetchLiveWorkspace,
  type LiveUser,
  type LiveWorkspace,
  mapTelemetryEvent,
  transitionLiveAlert,
} from "@/lib/live-api";

type StreamSpeed = 1 | 2 | 4;
export type PlatformMode = "SIMULATION" | "LIVE";
export type LiveConnectionState = "DISCONNECTED" | "CONNECTING" | "CONNECTED" | "RECONNECTING" | "POLLING" | "ERROR";

type PlatformContextValue = {
  role: DemoRole;
  mode: PlatformMode;
  connectionState: LiveConnectionState;
  liveUser: LiveUser | null;
  liveError: string | null;
  isStreaming: boolean;
  speed: StreamSpeed;
  sites: DemoSite[];
  meters: DemoMeter[];
  sources: DemoSource[];
  readings: DemoReading[];
  alerts: DemoAlert[];
  setRole: (role: DemoRole) => void;
  setSpeed: (speed: StreamSpeed) => void;
  toggleStreaming: () => void;
  acknowledgeAlert: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  resetDemo: () => void;
  connectLive: (username: string, password: string) => Promise<boolean>;
  disconnectLive: () => Promise<void>;
};

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({
  children,
  autoStart = true,
}: {
  children: ReactNode;
  autoStart?: boolean;
}) {
  const [simulationRole, setSimulationRole] = useState<DemoRole>("ADMIN");
  const [mode, setMode] = useState<PlatformMode>("SIMULATION");
  const [connectionState, setConnectionState] = useState<LiveConnectionState>("DISCONNECTED");
  const [liveWorkspace, setLiveWorkspace] = useState<LiveWorkspace | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(autoStart);
  const [speed, setSpeed] = useState<StreamSpeed>(1);
  const [readings, setReadings] = useState<DemoReading[]>(initialReadings);
  const [alerts, setAlerts] = useState<DemoAlert[]>(initialAlerts);
  const tickRef = useRef(STREAM_START_TICK);
  const sseHealthyRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const isLive = mode === "LIVE" && liveWorkspace !== null;
  const isStreaming = isLive ? isPlaying : isPlaying && !reduceMotion;

  const loadLiveWorkspace = useCallback(async (background = false) => {
    if (!background) setConnectionState("CONNECTING");
    try {
      const workspace = await fetchLiveWorkspace();
      setLiveWorkspace(workspace);
      setConnectionState(background && !sseHealthyRef.current ? "POLLING" : "CONNECTED");
      setLiveError(null);
    } catch (error) {
      setConnectionState("ERROR");
      setLiveError(error instanceof Error ? error.message : "Unable to load the live workspace.");
      throw error;
    }
  }, []);

  const refreshLiveAlerts = useCallback(async () => {
    try {
      const updatedAlerts = await fetchLiveAlerts();
      setLiveWorkspace((current) => current ? { ...current, alerts: updatedAlerts } : current);
    } catch (error) {
      setLiveError(error instanceof Error ? error.message : "Unable to refresh live alerts.");
    }
  }, []);

  // Restore an existing encrypted HttpOnly session when browser fetch is available.
  useEffect(() => {
    if (typeof window.fetch !== "function") return;
    let cancelled = false;
    window.fetch("/api/session", { cache: "no-store" })
      .then(async (response) => {
        const session = await response.json().catch(() => null) as { authenticated?: boolean } | null;
        if (!response.ok || cancelled || session?.authenticated === false) return;
        await loadLiveWorkspace();
        if (!cancelled) {
          setMode("LIVE");
          setIsPlaying(true);
        }
      })
      .catch(() => {
        // No restored session/backend: retain the explicitly labelled simulator.
      });
    return () => { cancelled = true; };
  }, [loadLiveWorkspace]);

  // Deterministic simulator remains an independent, reliable fallback.
  useEffect(() => {
    if (isLive || !isStreaming) return;
    const timer = window.setInterval(() => {
      const event = createStreamEvent(tickRef.current);
      tickRef.current += 1;
      setReadings((current) => [event, ...current].slice(0, 80));
      if (event.status === "ACCEPTED" && event.energyKwh > ALERT_THRESHOLD_KWH) {
        const alert = createAlertFromEvent(event);
        setAlerts((current) => [alert, ...current].slice(0, 40));
      }
    }, 2600 / speed);
    return () => window.clearInterval(timer);
  }, [isLive, isStreaming, speed]);

  // Real post-commit SSE. EventSource reconnects automatically; polling is the fallback.
  useEffect(() => {
    if (!isLive || !isPlaying) return;
    sseHealthyRef.current = false;
    const source = new EventSource("/api/backend/sources/events/stream");
    source.onopen = () => {
      sseHealthyRef.current = true;
      setConnectionState("CONNECTED");
    };
    source.addEventListener("telemetry", (message) => {
      sseHealthyRef.current = true;
      setConnectionState("CONNECTED");
      const event = JSON.parse((message as MessageEvent).data) as ApiTelemetryEvent;
      const reading = mapTelemetryEvent(event);
      setLiveWorkspace((current) => current ? {
        ...current,
        readings: [reading, ...current.readings.filter((item) => item.id !== reading.id)].slice(0, 80),
      } : current);
      if (event.triggeredAlertCodes.length > 0) void refreshLiveAlerts();
    });
    source.onerror = () => {
      sseHealthyRef.current = false;
      setConnectionState("RECONNECTING");
    };
    return () => {
      sseHealthyRef.current = false;
      source.close();
    };
  }, [isLive, isPlaying, refreshLiveAlerts]);

  useEffect(() => {
    if (!isLive || !isPlaying) return;
    const poll = window.setInterval(() => {
      if (!sseHealthyRef.current && document.visibilityState === "visible") {
        void loadLiveWorkspace(true).catch(() => {
          // The visible error state preserves the last verified live snapshot.
        });
      }
    }, 15_000);
    return () => window.clearInterval(poll);
  }, [isLive, isPlaying, loadLiveWorkspace]);

  const visibleSiteIds = useMemo(
    () => new Set(simulationRole === "ADMIN" ? demoSites.map((site) => site.id) : [1]),
    [simulationRole],
  );
  const visibleReadings = useMemo(
    () => readings.filter((reading) => visibleSiteIds.has(reading.siteId)),
    [readings, visibleSiteIds],
  );
  const visibleAlerts = useMemo(
    () => alerts.filter((alert) => visibleSiteIds.has(alert.siteId)),
    [alerts, visibleSiteIds],
  );
  const actor = simulationRole === "ADMIN" ? "Demo admin" : "Cairo operator";

  const mutateLiveAlert = useCallback((alertId: string, action: "acknowledge" | "resolve") => {
    void transitionLiveAlert(alertId, action)
      .then((updated) => {
        setLiveWorkspace((current) => current ? {
          ...current,
          alerts: current.alerts.map((alert) => alert.id === alertId ? updated : alert),
        } : current);
        setLiveError(null);
      })
      .catch((error: unknown) => {
        setLiveError(error instanceof Error ? error.message : "Alert transition failed.");
      });
  }, []);

  const acknowledgeAlert = useCallback((alertId: string) => {
    if (mode === "LIVE") {
      mutateLiveAlert(alertId, "acknowledge");
      return;
    }
    setAlerts((current) => current.map((alert) => (
      alert.id === alertId && alert.status === "OPEN"
        ? transitionAlert(alert, "ACKNOWLEDGED", actor, new Date().toISOString())
        : alert
    )));
  }, [actor, mode, mutateLiveAlert]);

  const resolveAlert = useCallback((alertId: string) => {
    if (mode === "LIVE") {
      mutateLiveAlert(alertId, "resolve");
      return;
    }
    setAlerts((current) => current.map((alert) => (
      alert.id === alertId && alert.status !== "RESOLVED"
        ? transitionAlert(alert, "RESOLVED", actor, new Date().toISOString())
        : alert
    )));
  }, [actor, mode, mutateLiveAlert]);

  const resetDemo = useCallback(() => {
    if (mode === "LIVE") {
      void loadLiveWorkspace().catch(() => {
        // Error is already exposed in the connection controls.
      });
      return;
    }
    tickRef.current = STREAM_START_TICK;
    setReadings(initialReadings);
    setAlerts(initialAlerts);
    setIsPlaying(false);
  }, [loadLiveWorkspace, mode]);

  const connectLive = useCallback(async (username: string, password: string) => {
    setConnectionState("CONNECTING");
    setLiveError(null);
    try {
      const response = await window.fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message ?? "Live login failed.");
      await loadLiveWorkspace();
      setMode("LIVE");
      setIsPlaying(true);
      return true;
    } catch (error) {
      setMode("SIMULATION");
      setConnectionState("ERROR");
      setLiveError(error instanceof Error ? error.message : "Live login failed.");
      return false;
    }
  }, [loadLiveWorkspace]);

  const disconnectLive = useCallback(async () => {
    setMode("SIMULATION");
    setLiveWorkspace(null);
    setConnectionState("DISCONNECTED");
    setLiveError(null);
    setIsPlaying(autoStart && !reduceMotion);
    try {
      await window.fetch("/api/session", { method: "DELETE" });
    } catch {
      // Local live state is already closed; the cookie expires independently.
    }
  }, [autoStart, reduceMotion]);

  const role = isLive ? liveWorkspace.user.role : simulationRole;
  const value = useMemo<PlatformContextValue>(() => ({
    role,
    mode,
    connectionState,
    liveUser: isLive ? liveWorkspace.user : null,
    liveError,
    isStreaming,
    speed,
    sites: isLive ? liveWorkspace.sites : demoSites.filter((site) => visibleSiteIds.has(site.id)),
    meters: isLive ? liveWorkspace.meters : demoMeters.filter((meter) => visibleSiteIds.has(meter.siteId)),
    sources: isLive ? liveWorkspace.sources : demoSources.filter((source) => source.siteIds.some((siteId) => visibleSiteIds.has(siteId))),
    readings: isLive ? liveWorkspace.readings : visibleReadings,
    alerts: isLive ? liveWorkspace.alerts : visibleAlerts,
    setRole: setSimulationRole,
    setSpeed,
    toggleStreaming: () => setIsPlaying((current) => !current),
    acknowledgeAlert,
    resolveAlert,
    resetDemo,
    connectLive,
    disconnectLive,
  }), [
    role, mode, connectionState, isLive, liveWorkspace, liveError, isStreaming, speed,
    visibleSiteIds, visibleReadings, visibleAlerts, acknowledgeAlert, resolveAlert,
    resetDemo, connectLive, disconnectLive,
  ]);

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used inside PlatformProvider.");
  }
  return context;
}
