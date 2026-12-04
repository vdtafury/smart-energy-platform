export type DemoRole = "ADMIN" | "SITE_USER";
export type ReadingStatus = "ACCEPTED" | "DUPLICATE_IGNORED" | "REJECTED";
export type AlertStatus = "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
export type SourceMode = "STREAM" | "BATCH";

export type DemoSite = {
  id: number;
  code: string;
  name: string;
  shortName: string;
  city: string;
  region: string;
  equipmentCount: number;
  meterCount: number;
};

export type DemoMeter = {
  id: number;
  equipmentId: number;
  equipmentCode: string;
  equipmentName: string;
  equipmentType: string;
  siteId: number;
  sourceId: string;
  ratedKw: number;
  baseKwh: number;
};

export type DemoSource = {
  id: string;
  name: string;
  shortName: string;
  mode: SourceMode;
  protocol: string;
  sourceField: string;
  description: string;
  meterIds: number[];
  siteIds: number[];
  measurementOrigin?: "SYNTHETIC" | "MEASURED_ARCHIVE";
  provenanceUrl?: string;
  licenseName?: string;
  sourceTimezone?: string;
  archivePeriod?: string;
  derivationNote?: string;
};

export type DemoReading = {
  id: string;
  sourceEventId: string;
  sourceId: string;
  meterId: number;
  siteId: number;
  equipmentId: number;
  timestamp: string;
  energyKwh: number;
  powerW: number | null;
  voltageV: number | null;
  currentA: number | null;
  status: ReadingStatus;
};

export type DemoAlert = {
  id: string;
  code: string;
  ruleCode: "THRESHOLD_BREACH" | "SUSTAINED_HIGH_CONSUMPTION";
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  siteId: number;
  meterId: number;
  equipmentId: number;
  measuredKwh: number;
  thresholdKwh: number;
  message: string;
  status: AlertStatus;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNote?: string;
};

export const ALERT_THRESHOLD_KWH = 18;
export const STREAM_START_TICK = 25;
export const STREAM_EPOCH = Date.parse("2026-12-03T12:00:00.000Z");

export const demoSites: DemoSite[] = [
  {
    id: 1,
    code: "SITE-CAI-01",
    name: "Cairo Industrial Plant",
    shortName: "Cairo Plant",
    city: "Cairo",
    region: "Greater Cairo",
    equipmentCount: 4,
    meterCount: 4,
  },
  {
    id: 2,
    code: "SITE-ALX-02",
    name: "Alexandria Logistics Hub",
    shortName: "Alexandria Hub",
    city: "Alexandria",
    region: "Delta & Coast",
    equipmentCount: 3,
    meterCount: 3,
  },
  {
    id: 3,
    code: "SITE-GIZ-03",
    name: "Giza Smart Office Campus",
    shortName: "Giza Campus",
    city: "Giza",
    region: "Greater Cairo",
    equipmentCount: 3,
    meterCount: 3,
  },
];

export const demoSources: DemoSource[] = [
  {
    id: "cairo-https",
    name: "Cairo Smart Meter Gateway",
    shortName: "Cairo Gateway",
    mode: "STREAM",
    protocol: "HTTPS · JSON",
    sourceField: "energy_kwh → energyKwh",
    description: "Canonical smart-meter events arriving through the operational ingestion API.",
    meterIds: [101, 102, 103, 104],
    siteIds: [1],
  },
  {
    id: "alex-edge",
    name: "Alexandria Edge Buffer",
    shortName: "Alex Edge",
    mode: "STREAM",
    protocol: "Edge buffer · compact JSON",
    sourceField: "kwh → energyKwh",
    description: "Store-and-forward readings normalized after intermittent site connectivity.",
    meterIds: [105, 106, 107],
    siteIds: [2],
  },
  {
    id: "giza-scada",
    name: "Giza SCADA Adapter",
    shortName: "Giza SCADA",
    mode: "STREAM",
    protocol: "SCADA · CSV adapter",
    sourceField: "consumption → energyKwh",
    description: "Different source field names mapped into the same canonical reading shape.",
    meterIds: [108, 109, 110],
    siteIds: [3],
  },
  {
    id: "historian-csv",
    name: "Legacy Historian Import",
    shortName: "Historian CSV",
    mode: "BATCH",
    protocol: "CSV · scheduled batch",
    sourceField: "kwh_value → energyKwh",
    description: "Historical files remain a batch source; they are not mislabeled as a live stream.",
    meterIds: [],
    siteIds: [1, 2, 3],
  },
];

export const demoMeters: DemoMeter[] = [
  { id: 101, equipmentId: 1, equipmentCode: "EQ-CAI-HVAC-01", equipmentName: "Central Chiller Unit A", equipmentType: "HVAC", siteId: 1, sourceId: "cairo-https", ratedKw: 85, baseKwh: 8.2 },
  { id: 102, equipmentId: 2, equipmentCode: "EQ-CAI-CNC-02", equipmentName: "CNC Milling Line 1", equipmentType: "Machinery", siteId: 1, sourceId: "cairo-https", ratedKw: 110, baseKwh: 12.4 },
  { id: 103, equipmentId: 3, equipmentCode: "EQ-CAI-COMP-03", equipmentName: "Air Compressor Bank", equipmentType: "Machinery", siteId: 1, sourceId: "cairo-https", ratedKw: 65, baseKwh: 6.1 },
  { id: 104, equipmentId: 4, equipmentCode: "EQ-CAI-LGT-04", equipmentName: "Factory Floor LED Bay", equipmentType: "Lighting", siteId: 1, sourceId: "cairo-https", ratedKw: 28, baseKwh: 2.2 },
  { id: 105, equipmentId: 5, equipmentCode: "EQ-ALX-COLD-05", equipmentName: "Cold Storage Freezer A", equipmentType: "Refrigeration", siteId: 2, sourceId: "alex-edge", ratedKw: 95, baseKwh: 13.6 },
  { id: 106, equipmentId: 6, equipmentCode: "EQ-ALX-CONV-06", equipmentName: "Automated Sorting Conveyor", equipmentType: "Machinery", siteId: 2, sourceId: "alex-edge", ratedKw: 52, baseKwh: 7.4 },
  { id: 107, equipmentId: 7, equipmentCode: "EQ-ALX-EV-07", equipmentName: "Electric Forklift Chargers", equipmentType: "EV charging", siteId: 2, sourceId: "alex-edge", ratedKw: 44, baseKwh: 4.6 },
  { id: 108, equipmentId: 8, equipmentCode: "EQ-GIZ-HVAC-08", equipmentName: "Campus VRF Climate System", equipmentType: "HVAC", siteId: 3, sourceId: "giza-scada", ratedKw: 60, baseKwh: 6.8 },
  { id: 109, equipmentId: 9, equipmentCode: "EQ-GIZ-SRV-09", equipmentName: "Data Center Server Rack A", equipmentType: "IT load", siteId: 3, sourceId: "giza-scada", ratedKw: 48, baseKwh: 9.2 },
  { id: 110, equipmentId: 10, equipmentCode: "EQ-GIZ-LGT-10", equipmentName: "Smart Office Lighting Grid", equipmentType: "Lighting", siteId: 3, sourceId: "giza-scada", ratedKw: 22, baseKwh: 2.4 },
];

const streamingMeters = demoMeters;

const round = (value: number, digits = 4) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/**
 * Deterministic, accelerated telemetry used only by the browser demo.
 * Every eighth event retries the previous natural key; every sixth is invalid.
 */
export function createStreamEvent(tick: number): DemoReading {
  if (!Number.isInteger(tick) || tick < 1) {
    throw new Error("Stream tick must be a positive integer.");
  }

  const duplicate = tick % 8 === 0 && tick % 6 !== 0;
  const rejected = tick % 6 === 0;
  const effectiveTick = duplicate ? tick - 1 : tick;
  const meter = streamingMeters[(effectiveTick - 1) % streamingMeters.length];
  const source = demoSources.find((item) => item.id === meter.sourceId);
  if (!source) throw new Error(`Missing source for meter ${meter.id}.`);

  const variation = ((effectiveTick * 37) % 9) * 0.23;
  let energyKwh = round(meter.baseKwh + variation);
  if (effectiveTick % 7 === 0) {
    energyKwh = round(ALERT_THRESHOLD_KWH + 0.65 + (effectiveTick % 4) * 0.4);
  }
  if (rejected) {
    energyKwh = -0.5;
  }

  const powerW = round(energyKwh * 4000);
  const voltageV = meter.ratedKw >= 40 ? round(392 + (effectiveTick % 7) * 2.1, 2) : round(221 + (effectiveTick % 5) * 1.7, 2);
  const currentA = round(powerW / voltageV);
  const timestamp = new Date(STREAM_EPOCH + effectiveTick * 15 * 60 * 1000).toISOString();

  return {
    id: `SIM-${String(tick).padStart(5, "0")}`,
    sourceEventId: `${source.shortName.toUpperCase().replaceAll(" ", "-")}-${effectiveTick}${duplicate ? `-RETRY-${tick}` : ""}`,
    sourceId: source.id,
    meterId: meter.id,
    siteId: meter.siteId,
    equipmentId: meter.equipmentId,
    timestamp,
    energyKwh,
    powerW,
    voltageV,
    currentA,
    status: rejected ? "REJECTED" : duplicate ? "DUPLICATE_IGNORED" : "ACCEPTED",
  };
}

export function createAlertFromEvent(
  event: DemoReading,
  status: AlertStatus = "OPEN",
): DemoAlert {
  if (event.status !== "ACCEPTED" || event.energyKwh <= ALERT_THRESHOLD_KWH) {
    throw new Error("Alerts can only be created for accepted readings above the threshold.");
  }

  const alert: DemoAlert = {
    id: `alert-${event.id}`,
    code: `ALT-${event.id.replace("SIM-", "")}`,
    ruleCode: "THRESHOLD_BREACH",
    severity: "HIGH",
    siteId: event.siteId,
    meterId: event.meterId,
    equipmentId: event.equipmentId,
    measuredKwh: event.energyKwh,
    thresholdKwh: ALERT_THRESHOLD_KWH,
    message: `Meter ${event.meterId} exceeded ${ALERT_THRESHOLD_KWH} kWh in one 15-minute interval.`,
    status: "OPEN",
    createdAt: event.timestamp,
  };

  if (status === "OPEN") return alert;
  const acknowledgedAt = new Date(Date.parse(event.timestamp) + 60_000).toISOString();
  alert.status = status;
  alert.acknowledgedAt = acknowledgedAt;
  alert.acknowledgedBy = "Demo operator";

  if (status === "RESOLVED") {
    alert.resolvedAt = new Date(Date.parse(event.timestamp) + 120_000).toISOString();
    alert.resolvedBy = "Demo operator";
    alert.resolutionNote = "Load reviewed and operating schedule adjusted.";
  }
  return alert;
}

export const initialReadings: DemoReading[] = Array.from(
  { length: STREAM_START_TICK - 1 },
  (_, index) => createStreamEvent(index + 1),
).reverse();

export const initialAlerts: DemoAlert[] = [...initialReadings]
  .reverse()
  .filter((event) => event.status === "ACCEPTED" && event.energyKwh > ALERT_THRESHOLD_KWH)
  .map((event, index) => {
    const lifecycle: AlertStatus[] = ["RESOLVED", "ACKNOWLEDGED", "OPEN", "OPEN"];
    return createAlertFromEvent(event, lifecycle[index] ?? "OPEN");
  })
  .reverse();

export function transitionAlert(
  alert: DemoAlert,
  target: "ACKNOWLEDGED" | "RESOLVED",
  actor: string,
  timestamp: string,
): DemoAlert {
  if (alert.status === "RESOLVED" || alert.status === target) {
    throw new Error(`Cannot transition ${alert.code} from ${alert.status} to ${target}.`);
  }
  if (target === "ACKNOWLEDGED" && alert.status !== "OPEN") {
    throw new Error(`Cannot transition ${alert.code} from ${alert.status} to ACKNOWLEDGED.`);
  }

  return {
    ...alert,
    status: target,
    acknowledgedAt: alert.acknowledgedAt ?? timestamp,
    acknowledgedBy: alert.acknowledgedBy ?? actor,
    ...(target === "RESOLVED"
      ? {
          resolvedAt: timestamp,
          resolvedBy: actor,
          resolutionNote: "Reviewed and resolved from the operations workspace.",
        }
      : {}),
  };
}

export const hourlyLoadProfile = [
  { label: "00", value: 48 }, { label: "02", value: 43 }, { label: "04", value: 40 },
  { label: "06", value: 52 }, { label: "08", value: 79 }, { label: "10", value: 96 },
  { label: "12", value: 112 }, { label: "14", value: 128 }, { label: "16", value: 119 },
  { label: "18", value: 104 }, { label: "20", value: 87 }, { label: "22", value: 63 },
] as const;

export function readingsToCsv(readings: DemoReading[]): string {
  const header = "event_id,source,meter_id,site_id,timestamp_utc,energy_kwh,power_w,status";
  const rows = readings.map((reading) => [
    reading.id,
    reading.sourceId,
    reading.meterId,
    reading.siteId,
    reading.timestamp,
    reading.energyKwh.toFixed(4),
    reading.powerW?.toFixed(4) ?? "NOT_MEASURED",
    reading.status,
  ].join(","));
  return [header, ...rows].join("\n");
}
