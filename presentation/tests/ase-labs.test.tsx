import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AlertStateLab, applyAlertCommand, AuthorizationLab, authorizeSite, decideIngestion, IngestionDecisionLab } from "@/components/ase/behavior-labs";
import { BvaExplorer, evaluateThreshold } from "@/components/ase/verification-explorer";

describe("ASE behavioral teaching models", () => {
  it("distinguishes accepted, duplicate-ignored and rejected ingestion outcomes", () => {
    expect(decideIngestion("new")).toMatchObject({ http: "201", outcome: "CREATED", accepted: true });
    expect(decideIngestion("duplicate-source")).toMatchObject({ http: "200", outcome: "DUPLICATE_IGNORED", accepted: false });
    expect(decideIngestion("duplicate-natural")).toMatchObject({ http: "200", outcome: "DUPLICATE_IGNORED", accepted: false });
    expect(decideIngestion("invalid")).toMatchObject({ http: "400", outcome: "REJECTED", accepted: false });
  });

  it("renders the selected ingestion decision only after the scenario is run", () => {
    render(<IngestionDecisionLab />);
    expect(screen.getByText("CREATED", { selector: ".ase-decision-flow strong" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Negative energy/ }));
    expect(screen.getByText("CREATED", { selector: ".ase-decision-flow strong" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Evaluate scenario" }));
    expect(screen.getByText("REJECTED", { selector: ".ase-decision-flow strong" })).toBeInTheDocument();
    expect(screen.getByText(/without creating an energy reading/)).toBeInTheDocument();
  });

  it("enforces valid alert transitions and rejects duplicate or terminal commands", () => {
    expect(applyAlertCommand("OPEN", "ACKNOWLEDGE")).toMatchObject({ accepted: true, state: "ACKNOWLEDGED" });
    expect(applyAlertCommand("ACKNOWLEDGED", "ACKNOWLEDGE").accepted).toBe(false);
    expect(applyAlertCommand("OPEN", "RESOLVE")).toMatchObject({ accepted: true, state: "RESOLVED" });
    expect(applyAlertCommand("RESOLVED", "RESOLVE").accepted).toBe(false);

    render(<AlertStateLab />);
    const acknowledge = screen.getByRole("button", { name: "Acknowledge" });
    fireEvent.click(acknowledge);
    expect(screen.getByText("ACKNOWLEDGED", { selector: ".ase-alert-commands strong" })).toBeInTheDocument();
    fireEvent.click(acknowledge);
    expect(screen.getByText(/ACKNOWLEDGE rejected in ACKNOWLEDGED/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resolve" }));
    expect(screen.getByText("RESOLVED", { selector: ".ase-alert-commands strong" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resolve" }));
    expect(screen.getByText(/RESOLVE rejected in RESOLVED/)).toBeInTheDocument();
    expect(screen.getByText("RESOLVED", { selector: ".ase-alert-commands strong" })).toBeInTheDocument();
  });

  it("keeps authentication and site authorization decisions distinct", () => {
    expect(authorizeSite("ADMIN", 2).status).toBe(200);
    expect(authorizeSite("CAIRO_OPERATOR", 1).status).toBe(200);
    expect(authorizeSite("CAIRO_OPERATOR", 2).status).toBe(403);
    expect(authorizeSite("ANONYMOUS", 1).status).toBe(401);

    render(<AuthorizationLab />);
    fireEvent.click(screen.getByRole("button", { name: "Site 2 · Alexandria" }));
    expect(screen.getByText("403", { selector: ".ase-auth-result > strong" })).toBeInTheDocument();
    expect(screen.getByText("FORBIDDEN_SITE_ACCESS")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Administrator/ }));
    expect(screen.getByText("200", { selector: ".ase-auth-result > strong" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Anonymous/ }));
    expect(screen.getByText("401", { selector: ".ase-auth-result > strong" })).toBeInTheDocument();
  });
});

describe("ASE EP/BVA verification explorer", () => {
  it("uses a strict threshold and a separate negative invalid partition", () => {
    expect(evaluateThreshold(17.9999)).toMatchObject({ valid: true, triggered: false, outcome: "NOT_TRIGGERED" });
    expect(evaluateThreshold(18)).toMatchObject({ valid: true, triggered: false, outcome: "NOT_TRIGGERED" });
    expect(evaluateThreshold(18.0001)).toMatchObject({ valid: true, triggered: true, outcome: "TRIGGERED · HIGH" });
    expect(evaluateThreshold(-0.0001)).toMatchObject({ valid: false, outcome: "REJECTED_NEGATIVE" });
    expect(evaluateThreshold(Number.NaN)).toMatchObject({ valid: false, outcome: "INVALID_INPUT" });
  });

  it("updates boundary presets and rejects malformed numeric input explicitly", () => {
    render(<BvaExplorer />);
    expect(screen.getByText("NOT_TRIGGERED")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /18.0001/ }));
    expect(screen.getByText("TRIGGERED · HIGH")).toBeInTheDocument();
    expect(screen.getByText(/18.0001 > 18.0000 kWh/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /18.0000 exactly at|18.0000exactly at/ }));
    expect(screen.getByText("NOT_TRIGGERED")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Energy reading · kWh" }), { target: { value: "not-a-number" } });
    expect(screen.getByText("INVALID_INPUT")).toBeInTheDocument();
  });
});
