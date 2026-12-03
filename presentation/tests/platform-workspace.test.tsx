import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AlertsPage from "@/app/platform/alerts/page";
import ReadingsPage from "@/app/platform/readings/page";
import { PlatformProvider, usePlatform } from "@/components/platform/platform-provider";

function StreamProbe() {
  const { readings, alerts } = usePlatform();
  return (
    <>
      <output aria-label="Event count">{readings.length}</output>
      <output aria-label="Alert count">{alerts.length}</output>
      <output aria-label="Latest event">{readings[0]?.id}</output>
    </>
  );
}

function RoleProbe() {
  const { setRole, sites, readings } = usePlatform();
  return (
    <>
      <button onClick={() => setRole("SITE_USER")}>Use Cairo role</button>
      <output aria-label="Visible site count">{sites.length}</output>
      <output aria-label="Visible site ids">{[...new Set(readings.map((reading) => reading.siteId))].sort().join(",")}</output>
    </>
  );
}

describe("platform workspace interactions", () => {
  it("emits new stream events and creates an alert when the threshold is crossed", () => {
    vi.useFakeTimers();
    try {
      render(<PlatformProvider><StreamProbe /></PlatformProvider>);
      const initialEvents = Number(screen.getByLabelText("Event count").textContent);
      const initialAlerts = Number(screen.getByLabelText("Alert count").textContent);

      act(() => {
        vi.advanceTimersByTime(4 * 2600);
      });

      expect(Number(screen.getByLabelText("Event count").textContent)).toBe(initialEvents + 4);
      expect(Number(screen.getByLabelText("Alert count").textContent)).toBe(initialAlerts + 1);
      expect(screen.getByLabelText("Latest event")).toHaveTextContent("SIM-00028");
    } finally {
      vi.useRealTimers();
    }
  });

  it("starts, pauses, and filters the normalized multi-source stream", async () => {
    const user = userEvent.setup();
    render(<PlatformProvider autoStart={false}><ReadingsPage /></PlatformProvider>);

    expect(screen.getByRole("heading", { name: "Live readings" })).toBeInTheDocument();
    expect(screen.getByText("Stream is paused")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Resume stream" }));
    expect(screen.getByText("Stream is running")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause stream" })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Source"), "alex-edge");
    await user.selectOptions(screen.getByLabelText("Processing result"), "REJECTED");

    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(within(row).getByText("Alex Edge")).toBeInTheDocument();
      expect(within(row).getByText("REJECTED")).toBeInTheDocument();
    }

    await user.click(screen.getByRole("button", { name: "Pause stream" }));
    expect(screen.getByText("Stream is paused")).toBeInTheDocument();
  });

  it("limits the site-operator preview to Cairo data", async () => {
    const user = userEvent.setup();
    render(<PlatformProvider autoStart={false}><RoleProbe /></PlatformProvider>);

    expect(screen.getByLabelText("Visible site count")).toHaveTextContent("3");
    expect(screen.getByLabelText("Visible site ids")).toHaveTextContent("1,2,3");

    await user.click(screen.getByRole("button", { name: "Use Cairo role" }));
    expect(screen.getByLabelText("Visible site count")).toHaveTextContent("1");
    expect(screen.getByLabelText("Visible site ids")).toHaveTextContent("1");
  });

  it("acknowledges and resolves an alert through the workspace actions", async () => {
    const user = userEvent.setup();
    render(<PlatformProvider autoStart={false}><AlertsPage /></PlatformProvider>);

    const acknowledgeButton = screen.getAllByRole("button", { name: /^Acknowledge ALT-/ })[0];
    const alertCode = acknowledgeButton.getAttribute("aria-label")?.replace("Acknowledge ", "");
    expect(alertCode).toBeTruthy();

    await user.click(acknowledgeButton);
    expect(screen.queryByRole("button", { name: `Acknowledge ${alertCode}` })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: `Resolve ${alertCode}` }));
    expect(screen.queryByRole("button", { name: `Resolve ${alertCode}` })).not.toBeInTheDocument();
    expect(screen.getAllByText("Lifecycle complete").length).toBeGreaterThan(0);
  });
});
