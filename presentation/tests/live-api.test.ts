import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLiveWorkspace, mapTelemetryEvent, transitionLiveAlert } from "@/lib/live-api";

const workspacePayload = {
  user: { username: "admin", role: "ADMIN", siteIds: [1, 2, 3] },
  sites: [{ siteId: 1, siteCode: "SITE-CAI-01", siteName: "Cairo Industrial Plant", city: "Cairo", region: "Greater Cairo", active: true }],
  equipment: [{ equipmentId: 1, siteId: 1, equipmentCode: "EQ-CAI-HVAC-01", equipmentName: "Central Chiller Unit A", equipmentType: "HVAC", ratedPowerKw: 85, active: true }],
  meters: [{ meterId: 101, equipmentId: 1, siteId: 1, meterCode: "MTR-101", meterType: "SMART_INTERVAL_15M", unitOfMeasure: "kWh", sourceId: "cairo-https", active: true }],
  sources: [{ sourceId: "cairo-https", sourceName: "Cairo Smart Meter Gateway", shortName: "Cairo Gateway", sourceMode: "STREAM", protocol: "HTTPS · JSON", sourceField: "energy_kwh → energyKwh", description: "Live source", siteId: 1, active: true }],
  events: [{ eventId: 44, sourceEventId: "CAI-44", sourceId: "cairo-https", readingId: 91, meterId: 101, siteId: 1, equipmentId: 1, readingTimestampUtc: "2026-12-03T18:00:00Z", voltageV: 400, currentA: 192.5, powerW: 77000, energyKwh: 19.25, status: "ACCEPTED", triggeredAlertCodes: ["ALT-LIVE"], receivedAtUtc: "2026-12-03T18:00:01Z" }],
  alerts: [{ alertId: 8, alertCode: "ALT-LIVE", ruleCode: "THRESHOLD_BREACH", severity: "HIGH", status: "OPEN", siteId: 1, equipmentId: 1, meterId: 101, triggerReadingId: 91, measuredValueKwh: 19.25, thresholdValueKwh: 18, message: "Threshold crossed", createdAtUtc: "2026-12-03T18:00:01Z" }],
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

afterEach(() => vi.unstubAllGlobals());

describe("live operational API adapter", () => {
  it("maps the backend workspace without confusing simulated and persisted identities", async () => {
    const request = vi.fn().mockResolvedValue(jsonResponse(workspacePayload));
    vi.stubGlobal("fetch", request);
    const workspace = await fetchLiveWorkspace();
    expect(request).toHaveBeenCalledWith("/api/backend/workspace", expect.objectContaining({ cache: "no-store" }));
    expect(workspace.sites[0]).toMatchObject({ id: 1, equipmentCount: 1, meterCount: 1 });
    expect(workspace.meters[0]).toMatchObject({ id: 101, equipmentName: "Central Chiller Unit A", ratedKw: 85 });
    expect(workspace.readings[0]).toMatchObject({ id: "LIVE-44", sourceEventId: "CAI-44", energyKwh: 19.25, status: "ACCEPTED" });
    expect(workspace.alerts[0]).toMatchObject({ id: "8", code: "ALT-LIVE", status: "OPEN" });
  });

  it("preserves unmeasured channels as null instead of fabricating zeroes", () => {
    const reading = mapTelemetryEvent({
      eventId: 45, sourceEventId: "LCL-MAC000002-2012-12-10T00:30:00Z", sourceId: "london-lcl-csv",
      readingId: 92, meterId: 301, siteId: 5, equipmentId: 15,
      readingTimestampUtc: "2012-12-10T00:30:00Z", energyKwh: 0.204,
      powerW: null, voltageV: null, currentA: null, status: "ACCEPTED",
      triggeredAlertCodes: [], receivedAtUtc: "2026-12-03T18:00:01Z",
    });
    expect(reading).toMatchObject({ energyKwh: 0.204, powerW: null, voltageV: null, currentA: null });
  });

  it("maps real archive provenance and observation metadata", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({
      ...workspacePayload,
      sources: [{
        ...workspacePayload.sources[0], sourceId: "london-lcl-csv", sourceName: "Low Carbon London Smart Meters",
        measurementOrigin: "MEASURED_ARCHIVE", provenanceUrl: "https://data.london.gov.uk/dataset/smartmeter-energy-use-data-in-london-households/",
        licenseName: "CC BY 4.0", sourceTimezone: "UTC (fixed GMT archive)", archivePeriod: "2012–2013",
      }],
    })));
    const workspace = await fetchLiveWorkspace();
    expect(workspace.sources[0]).toMatchObject({
      measurementOrigin: "MEASURED_ARCHIVE", licenseName: "CC BY 4.0",
      sourceTimezone: "UTC (fixed GMT archive)", archivePeriod: "2012–2013",
    });
  });

  it("posts lifecycle actions through the BFF and maps the persisted response", async () => {
    const request = vi.fn().mockResolvedValue(jsonResponse({
      ...workspacePayload.alerts[0],
      status: "RESOLVED",
      resolvedAtUtc: "2026-12-03T18:05:00Z",
      resolvedBy: "admin",
    }));
    vi.stubGlobal("fetch", request);
    const alert = await transitionLiveAlert("8", "resolve");
    expect(request).toHaveBeenCalledWith("/api/backend/alerts/8/resolve", expect.objectContaining({ method: "POST" }));
    expect(alert.status).toBe("RESOLVED");
    expect(alert.resolvedBy).toBe("admin");
  });

  it("surfaces backend authorization and validation failures instead of claiming success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ message: "Site access denied" }, 403)));
    await expect(fetchLiveWorkspace()).rejects.toMatchObject({ status: 403, message: "Site access denied" });
  });
});
