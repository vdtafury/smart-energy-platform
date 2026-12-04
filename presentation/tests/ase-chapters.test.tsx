import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DfdExplorer, SequenceExplorer, UmlExplorer } from "@/components/ase/modeling-labs";
import { RequirementsExplorer } from "@/components/ase/requirements-explorer";
import { aseChapters, aseRequirements } from "@/content/ase";
import { aseFlowStories } from "@/content/ase-flow-stories";
import { flowTargets } from "@/components/flow/flow-targets";

describe("Independent ASE course experience", () => {
  it("provides five unique chapters and a complete independent guided narrative", () => {
    expect(aseChapters.map((chapter) => chapter.slug)).toEqual(["requirements", "modeling", "architecture", "behavior", "verification"]);
    expect(new Set(aseChapters.map((chapter) => chapter.slug)).size).toBe(5);
    expect(Object.keys(aseFlowStories).sort()).toEqual(["architecture", "behavior", "modeling", "overview", "requirements", "verification"].sort());
    for (const story of Object.values(aseFlowStories)) {
      expect(story.steps.length).toBeGreaterThanOrEqual(4);
      for (const item of story.steps) {
        expect(item.description.length).toBeGreaterThan(60);
        expect(flowTargets[story.id]?.[item.id], `${story.id}/${item.id} needs an actual spotlight target`).toBeTruthy();
      }
    }
  });

  it("catalogues every requirement type with stable unique IDs and explicit evidence status", () => {
    expect(aseRequirements).toHaveLength(25);
    expect(new Set(aseRequirements.map((item) => item.id)).size).toBe(25);
    for (const type of ["BR", "SR", "FR", "NFR", "TR"]) expect(aseRequirements.some((item) => item.type === type)).toBe(true);
    expect(aseRequirements.find((item) => item.id === "NFR-001")?.status).toBe("OPEN");
    expect(aseRequirements.find((item) => item.id === "FR-009")?.verification).toContain("SIMULATED");
    for (const item of aseRequirements) {
      expect(item.acceptance.length).toBeGreaterThan(40);
      expect(item.artifact).toBeTruthy();
      expect(item.verification).toBeTruthy();
    }
  });

  it("filters requirements and exposes acceptance rather than only the statement", () => {
    render(<RequirementsExplorer />);
    fireEvent.click(screen.getByRole("button", { name: /NFRSolution · non-functional/ }));
    expect(screen.getByRole("heading", { name: "Performance target remains unratified" })).toBeInTheDocument();
    expect(screen.getByText(/No verified performance claim is made/)).toBeInTheDocument();
    expect(screen.getAllByText("OPEN / UNVERIFIED").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "All types" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Search requirements" }), { target: { value: "FR-005" } });
    fireEvent.click(screen.getByRole("button", { name: /FR-005EXECUTED EVIDENCEAuditable alert lifecycle/ }));
    expect(screen.getByRole("heading", { name: "Auditable alert lifecycle" })).toBeInTheDocument();
    expect(screen.getAllByText(/RESOLVED is terminal/).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByRole("textbox", { name: "Search requirements" }), { target: { value: "not-a-real-requirement" } });
    expect(screen.getByText("No requirement matches this filter.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("of 25 shown")).toBeInTheDocument();
  });

  it("preserves all six external DFD flows and exposes UML responsibilities", () => {
    const { unmount } = render(<DfdExplorer />);
    fireEvent.click(screen.getByRole("button", { name: "Level 0 · 1.0–4.0" }));
    expect(screen.getByText("3 inputs = 3 inputs")).toBeInTheDocument();
    expect(screen.getByText("3 outputs = 3 outputs")).toBeInTheDocument();
    expect(screen.getAllByText("✓ MATCH")).toHaveLength(6);
    unmount();

    render(<UmlExplorer />);
    fireEvent.click(screen.getByRole("button", { name: /AlertStatus/ }));
    expect(screen.getByText(/Owns the legal transition table/)).toBeInTheDocument();
    expect(screen.getByText(/null, same-state and terminal transitions return false/)).toBeInTheDocument();
  });

  it("steps through the canonical sequence without pretending it is a network capture", () => {
    render(<SequenceExplorer />);
    expect(screen.getByRole("heading", { name: "POST /api/v1/readings" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next sequence message" }));
    expect(screen.getByRole("heading", { name: "assertCanAccessSite(auth, siteId)" })).toBeInTheDocument();
    expect(screen.getByText(/not a captured network trace/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset sequence" }));
    expect(screen.getByRole("heading", { name: "POST /api/v1/readings" })).toBeInTheDocument();
  });
});
