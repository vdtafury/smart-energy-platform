import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLiveWorkspace, transitionLiveAlert } from "@/lib/live-api";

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
