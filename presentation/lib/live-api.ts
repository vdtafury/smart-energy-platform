import type {
  AlertStatus,
  DemoAlert,
  DemoMeter,
  DemoReading,
  DemoRole,
  DemoSite,
  DemoSource,
  ReadingStatus,
} from "@/content/platform";

export type LiveUser = { username: string; role: DemoRole; siteIds: number[] };

type ApiSite = {
  siteId: number; siteCode: string; siteName: string; address?: string;
  city: string; region: string; active: boolean;
};
type ApiEquipment = {
  equipmentId: number; siteId: number; equipmentCode: string; equipmentName: string;
  equipmentType: string; ratedPowerKw?: number | null; serialNumber?: string; active: boolean;
};
type ApiMeter = {
  meterId: number; equipmentId: number; siteId: number; meterCode: string;
  meterType: string; unitOfMeasure: string; sourceId?: string; active: boolean;
};
type ApiSource = {
  sourceId: string; sourceName: string; shortName: string; sourceMode: "STREAM" | "BATCH";
  protocol: string; sourceField: string; description: string; siteId?: number; active: boolean;
  measurementOrigin?: "SYNTHETIC" | "MEASURED_ARCHIVE"; provenanceUrl?: string; licenseName?: string;
  sourceTimezone?: string; archivePeriod?: string; derivationNote?: string;
};
export type ApiTelemetryEvent = {
  eventId: number; sourceEventId: string; sourceId: string; readingId?: number;
  meterId?: number; siteId?: number; equipmentId?: number; readingTimestampUtc?: string;
  voltageV?: number | null; currentA?: number | null; powerW?: number | null; energyKwh?: number | null;
  status: ReadingStatus; rejectionReason?: string; triggeredAlertCodes: string[]; receivedAtUtc: string;
};
type ApiAlert = {
  alertId: number; alertCode: string; ruleCode: DemoAlert["ruleCode"]; severity: DemoAlert["severity"];
  status: AlertStatus; siteId: number; equipmentId: number; meterId: number; triggerReadingId?: number;
  measuredValueKwh: number; thresholdValueKwh: number; message: string; createdAtUtc: string;
  acknowledgedAtUtc?: string; acknowledgedBy?: string; resolvedAtUtc?: string;
  resolvedBy?: string; resolutionNote?: string;
};
type ApiWorkspace = {
  user: LiveUser; sites: ApiSite[]; equipment: ApiEquipment[]; meters: ApiMeter[];
  sources: ApiSource[]; events: ApiTelemetryEvent[]; alerts: ApiAlert[];
};
export type LiveWorkspace = {
  user: LiveUser; sites: DemoSite[]; meters: DemoMeter[]; sources: DemoSource[];
  readings: DemoReading[]; alerts: DemoAlert[];
};

export class LiveApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "LiveApiError";
  }
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/backend${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new LiveApiError(body.message ?? body.rejectionReason ?? `Operational API returned ${response.status}.`, response.status);
  }
  return body as T;
}

export async function fetchLiveWorkspace(): Promise<LiveWorkspace> {
  const workspace = await apiRequest<ApiWorkspace>("/workspace");
  const meters = workspace.meters.map((meter) => {
    const equipment = workspace.equipment.find((item) => item.equipmentId === meter.equipmentId);
    return {
      id: meter.meterId,
      equipmentId: meter.equipmentId,
      equipmentCode: equipment?.equipmentCode ?? `EQ-${meter.equipmentId}`,
      equipmentName: equipment?.equipmentName ?? "Operational equipment",
      equipmentType: equipment?.equipmentType ?? "Metered load",
      siteId: meter.siteId,
      sourceId: meter.sourceId ?? "historian-csv",
      ratedKw: Number(equipment?.ratedPowerKw ?? 0),
      baseKwh: 0,
    } satisfies DemoMeter;
  });
  const sites = workspace.sites.map((site) => ({
    id: site.siteId,
    code: site.siteCode,
    name: site.siteName,
    shortName: ({ 1: "Cairo Plant", 2: "Alexandria Hub", 3: "Giza Campus", 4: "Sceaux · France", 5: "London · UK", 6: "New South Wales · AU" } as Record<number, string>)[site.siteId] ?? site.siteName,
    city: site.city,
    region: site.region,
    equipmentCount: workspace.equipment.filter((item) => item.siteId === site.siteId).length,
    meterCount: workspace.meters.filter((item) => item.siteId === site.siteId).length,
  } satisfies DemoSite));
  const sources = workspace.sources.map((source) => ({
    id: source.sourceId,
    name: source.sourceName,
    shortName: source.shortName,
    mode: source.sourceMode,
    protocol: source.protocol,
    sourceField: source.sourceField,
    description: source.description,
    meterIds: meters.filter((meter) => meter.sourceId === source.sourceId).map((meter) => meter.id),
    siteIds: source.siteId ? [source.siteId] : sites.map((site) => site.id),
    measurementOrigin: source.measurementOrigin ?? "SYNTHETIC",
    provenanceUrl: source.provenanceUrl,
    licenseName: source.licenseName,
    sourceTimezone: source.sourceTimezone,
    archivePeriod: source.archivePeriod,
    derivationNote: source.derivationNote,
  } satisfies DemoSource));
  return {
    user: workspace.user,
    sites,
    meters,
    sources,
    readings: workspace.events.map(mapTelemetryEvent),
    alerts: workspace.alerts.map(mapAlert),
  };
}

export function mapTelemetryEvent(event: ApiTelemetryEvent): DemoReading {
  return {
    id: `LIVE-${event.eventId}`,
    sourceEventId: event.sourceEventId,
    sourceId: event.sourceId,
    meterId: event.meterId ?? 0,
    siteId: event.siteId ?? 0,
    equipmentId: event.equipmentId ?? 0,
    timestamp: event.readingTimestampUtc ?? event.receivedAtUtc,
    energyKwh: Number(event.energyKwh ?? 0),
    powerW: event.powerW == null ? null : Number(event.powerW),
    voltageV: event.voltageV == null ? null : Number(event.voltageV),
    currentA: event.currentA == null ? null : Number(event.currentA),
    status: event.status,
  };
}

export async function fetchLiveAlerts() {
  const page = await apiRequest<{ content: ApiAlert[] }>("/alerts?size=100");
  return page.content.map(mapAlert);
}

export function mapAlert(alert: ApiAlert): DemoAlert {
  return {
    id: String(alert.alertId),
    code: alert.alertCode,
    ruleCode: alert.ruleCode,
    severity: alert.severity,
    siteId: alert.siteId,
    meterId: alert.meterId,
    equipmentId: alert.equipmentId,
    measuredKwh: Number(alert.measuredValueKwh),
    thresholdKwh: Number(alert.thresholdValueKwh),
    message: alert.message,
    status: alert.status,
    createdAt: alert.createdAtUtc,
    acknowledgedAt: alert.acknowledgedAtUtc,
    acknowledgedBy: alert.acknowledgedBy,
    resolvedAt: alert.resolvedAtUtc,
    resolvedBy: alert.resolvedBy,
    resolutionNote: alert.resolutionNote,
  };
}

export async function transitionLiveAlert(alertId: string, action: "acknowledge" | "resolve") {
  const alert = await apiRequest<ApiAlert>(`/alerts/${encodeURIComponent(alertId)}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    ...(action === "resolve" ? { body: JSON.stringify({ resolutionNote: "Reviewed and resolved from the live operations workspace." }) } : {}),
  });
  return mapAlert(alert);
}
