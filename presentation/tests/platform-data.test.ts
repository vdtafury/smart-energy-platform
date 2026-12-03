import { describe, expect, it } from "vitest";
import {
  ALERT_THRESHOLD_KWH,
  createAlertFromEvent,
  createStreamEvent,
  demoMeters,
  demoSources,
  initialAlerts,
  initialReadings,
  readingsToCsv,
  transitionAlert,
} from "@/content/platform";

describe("multi-source telemetry fixtures", () => {
  it("normalizes three streaming adapters with valid meter/source ownership", () => {
    const streamingSourceIds = new Set(
      initialReadings.filter((reading) => reading.status !== "REJECTED").map((reading) => reading.sourceId),
    );

    expect(streamingSourceIds).toEqual(new Set(["cairo-https", "alex-edge", "giza-scada"]));
    expect(demoSources.filter((source) => source.mode === "STREAM")).toHaveLength(3);
    expect(demoSources.find((source) => source.id === "historian-csv")?.mode).toBe("BATCH");

    for (const reading of initialReadings) {
      const meter = demoMeters.find((item) => item.id === reading.meterId);
      expect(meter).toBeDefined();
      expect(reading.siteId).toBe(meter?.siteId);
      expect(reading.equipmentId).toBe(meter?.equipmentId);
      expect(reading.sourceId).toBe(meter?.sourceId);
    }
  });

  it("models exact natural-key retries and negative-measurement rejection", () => {
    const events = Array.from({ length: 24 }, (_, index) => createStreamEvent(index + 1));
    const duplicates = events.filter((event) => event.status === "DUPLICATE_IGNORED");
    const rejected = events.filter((event) => event.status === "REJECTED");

    expect(duplicates.length).toBeGreaterThan(0);
    expect(rejected.length).toBeGreaterThan(0);
    expect(rejected.every((event) => event.energyKwh < 0)).toBe(true);

    for (const duplicate of duplicates) {
      const original = events.find((event) => (
        event.id !== duplicate.id
        && event.meterId === duplicate.meterId
        && event.timestamp === duplicate.timestamp
      ));
      expect(original).toBeDefined();
      expect(original?.energyKwh).toBe(duplicate.energyKwh);
    }
  });

  it("creates alerts only for accepted threshold breaches, including Cairo-visible alerts", () => {
    expect(initialAlerts.length).toBeGreaterThan(0);
    expect(initialAlerts.some((alert) => alert.siteId === 1)).toBe(true);
    expect(initialAlerts.every((alert) => alert.measuredKwh > ALERT_THRESHOLD_KWH)).toBe(true);

    const acceptedHigh = createStreamEvent(7);
    expect(() => createAlertFromEvent(acceptedHigh)).not.toThrow();
    expect(() => createAlertFromEvent(createStreamEvent(8))).toThrow();
    expect(() => createAlertFromEvent(createStreamEvent(11))).toThrow();
  });

  it("enforces alert transitions without mutating the original alert", () => {
    const original = createAlertFromEvent(createStreamEvent(7));
    const acknowledged = transitionAlert(original, "ACKNOWLEDGED", "Test operator", "2026-12-03T13:00:00.000Z");
    const resolved = transitionAlert(acknowledged, "RESOLVED", "Test operator", "2026-12-03T13:05:00.000Z");

    expect(original.status).toBe("OPEN");
    expect(acknowledged.status).toBe("ACKNOWLEDGED");
    expect(acknowledged.acknowledgedBy).toBe("Test operator");
    expect(resolved.status).toBe("RESOLVED");
    expect(resolved.resolvedAt).toBe("2026-12-03T13:05:00.000Z");
    expect(() => transitionAlert(resolved, "ACKNOWLEDGED", "Test operator", "2026-12-03T13:10:00.000Z")).toThrow();

    const directlyResolved = transitionAlert(original, "RESOLVED", "Test operator", "2026-12-03T13:05:00.000Z");
    expect(directlyResolved.status).toBe("RESOLVED");
    expect(directlyResolved.acknowledgedAt).toBeDefined();
  });

  it("exports the normalized event schema as CSV", () => {
    const csv = readingsToCsv(initialReadings.slice(0, 3));
    const lines = csv.split("\n");

    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe("event_id,source,meter_id,site_id,timestamp_utc,energy_kwh,power_w,status");
    expect(lines.slice(1).every((line) => line.split(",").length === 8)).toBe(true);
  });
});
