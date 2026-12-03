import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlatformProvider, usePlatform } from "@/components/platform/platform-provider";

const emptyWorkspace = {
  user: { username: "admin", role: "ADMIN", siteIds: [1, 2, 3] },
  sites: [], equipment: [], meters: [], sources: [], events: [], alerts: [],
};

class MockEventSource {
  static instances: MockEventSource[] = [];
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private listeners = new Map<string, (event: MessageEvent) => void>();
  close = vi.fn();
  constructor(public readonly url: string) {
    MockEventSource.instances.push(this);
  }
  addEventListener(name: string, listener: (event: MessageEvent) => void) {
    this.listeners.set(name, listener);
  }
  emit(name: string, data: unknown) {
    this.listeners.get(name)?.(new MessageEvent(name, { data: JSON.stringify(data) }));
  }
}

function LiveProbe() {
  const { mode, connectionState, liveUser, readings, connectLive, disconnectLive } = usePlatform();
  return (
    <>
      <output aria-label="Mode">{mode}</output>
      <output aria-label="Connection">{connectionState}</output>
      <output aria-label="Live user">{liveUser?.username ?? "none"}</output>
      <output aria-label="Live event count">{readings.length}</output>
      <output aria-label="Latest live source">{readings[0]?.sourceId ?? "none"}</output>
      <button onClick={() => void connectLive("admin", "not-a-real-password")}>Connect</button>
      <button onClick={() => void disconnectLive()}>Disconnect</button>
    </>
  );
}

afterEach(() => {
  MockEventSource.instances = [];
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("live platform provider", () => {
  it("keeps the simulator at rest when no encrypted session exists", async () => {
    const request = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ authenticated: false }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    ));
    vi.stubGlobal("fetch", request);
    render(<PlatformProvider autoStart={false}><LiveProbe /></PlatformProvider>);

    await waitFor(() => expect(request).toHaveBeenCalledWith("/api/session", { cache: "no-store" }));
    expect(screen.getByLabelText("Mode")).toHaveTextContent("SIMULATION");
    expect(screen.getByLabelText("Live user")).toHaveTextContent("none");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("labels a successful workspace refresh as polling while SSE is unavailable", async () => {
    vi.useFakeTimers();
    const request = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/session" && init?.method === "POST") {
        return new Response(JSON.stringify(emptyWorkspace.user), { status: 200 });
      }
      if (url === "/api/session") return new Response(JSON.stringify({ authenticated: false }), { status: 200 });
      if (url === "/api/backend/workspace") return new Response(JSON.stringify(emptyWorkspace), { status: 200 });
      throw new Error(`Unexpected request: ${url}`);
    });
    vi.stubGlobal("fetch", request);
    vi.stubGlobal("EventSource", MockEventSource);
    render(<PlatformProvider autoStart={false}><LiveProbe /></PlatformProvider>);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Connect" }));
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(MockEventSource.instances).toHaveLength(1);
    act(() => MockEventSource.instances[0].onerror?.());
    expect(screen.getByLabelText("Connection")).toHaveTextContent("RECONNECTING");

    await act(async () => { await vi.advanceTimersByTimeAsync(15_000); });
    expect(screen.getByLabelText("Connection")).toHaveTextContent("POLLING");
    expect(screen.getByLabelText("Mode")).toHaveTextContent("LIVE");
  });

  it("authenticates through the BFF, receives scoped SSE, and disconnects cleanly", async () => {
    const request = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/session" && init?.method === "POST") {
        return new Response(JSON.stringify(emptyWorkspace.user), { status: 200 });
      }
      if (url === "/api/session" && init?.method === "DELETE") {
        return new Response(JSON.stringify({ disconnected: true }), { status: 200 });
      }
      if (url === "/api/session") return new Response("{}", { status: 401 });
      if (url === "/api/backend/workspace") return new Response(JSON.stringify(emptyWorkspace), { status: 200 });
      throw new Error(`Unexpected request: ${url}`);
    });
    vi.stubGlobal("fetch", request);
    vi.stubGlobal("EventSource", MockEventSource);
    const user = userEvent.setup();
    render(<PlatformProvider autoStart={false}><LiveProbe /></PlatformProvider>);

    await user.click(screen.getByRole("button", { name: "Connect" }));
    await waitFor(() => expect(screen.getByLabelText("Mode")).toHaveTextContent("LIVE"));
    expect(screen.getByLabelText("Live user")).toHaveTextContent("admin");
    await waitFor(() => expect(MockEventSource.instances).toHaveLength(1));
    const stream = MockEventSource.instances[0];
    expect(stream.url).toBe("/api/backend/sources/events/stream");
    act(() => stream.onopen?.());
    expect(screen.getByLabelText("Connection")).toHaveTextContent("CONNECTED");

    act(() => stream.emit("telemetry", {
      eventId: 51, sourceEventId: "CAI-LIVE-51", sourceId: "cairo-https", readingId: 91,
      meterId: 101, siteId: 1, equipmentId: 1, readingTimestampUtc: "2026-12-03T18:00:00Z",
      energyKwh: 19.25, powerW: 77000, voltageV: 400, currentA: 192.5,
      status: "ACCEPTED", triggeredAlertCodes: [], receivedAtUtc: "2026-12-03T18:00:01Z",
    }));
    expect(screen.getByLabelText("Live event count")).toHaveTextContent("1");
    expect(screen.getByLabelText("Latest live source")).toHaveTextContent("cairo-https");

    await user.click(screen.getByRole("button", { name: "Disconnect" }));
    await waitFor(() => expect(screen.getByLabelText("Mode")).toHaveTextContent("SIMULATION"));
    expect(stream.close).toHaveBeenCalled();
    expect(screen.getByLabelText("Live user")).toHaveTextContent("none");
  });
});
