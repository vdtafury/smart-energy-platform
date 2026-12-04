import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FlowExplainer } from "@/components/flow/flow-explainer";
import { dwFlowStories, homeFlowStory, platformFlowStories } from "@/content/flow-stories";

afterEach(() => vi.useRealTimers());

describe("Guided explanatory flow", () => {
  it("supports direct navigation, previous, next, and replay", () => {
    render(<FlowExplainer story={homeFlowStory} autoPlay={false} />);
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[0].title })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next flow step" }));
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[1].title })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous flow step" }));
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[0].title })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Go to step 4: PostgreSQL" }));
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[3].title })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to step 4: PostgreSQL" })).toHaveAttribute("aria-current", "step");

    fireEvent.click(screen.getByRole("button", { name: "Restart guided flow" }));
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[0].title })).toBeInTheDocument();
  });

  it("advances automatically only while playing", () => {
    vi.useFakeTimers();
    render(<FlowExplainer story={homeFlowStory} />);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[1].title })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pause guided flow" }));
    act(() => vi.advanceTimersByTime(15000));
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[1].title })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Play guided flow" }));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("heading", { name: homeFlowStory.steps[2].title })).toBeInTheDocument();
  });

  it("synchronizes safe OLAP selections with the actual operation controls", () => {
    const activate = vi.fn();
    render(<main><FlowExplainer story={dwFlowStories.olap} autoPlay={false} /><div className="dw-olap-studio"><div className="dw-olap-studio__operations">
      {["rollup", "drilldown", "slice", "dice", "pivot"].map((operation) => <button key={operation} data-flow-activate="true" className={operation === "rollup" ? "is-active" : ""} onClick={() => activate(operation)}>{operation}</button>)}
    </div></div></main>);
    fireEvent.click(screen.getByRole("button", { name: "Go to step 2: Slice" }));
    expect(activate).toHaveBeenCalledTimes(1);
    expect(activate).toHaveBeenCalledWith("slice");
    expect(screen.getByRole("button", { name: "slice" })).toHaveClass("flow-spotlight-target");
    expect(document.querySelector("main")).toHaveClass("flow-guide-active");
    fireEvent.click(screen.getByRole("button", { name: "Close spotlight guide" }));
    expect(document.querySelector("main")).not.toHaveClass("flow-guide-active");
  });

  it("spotlights alert actions without performing a mutating lifecycle transition", () => {
    const acknowledge = vi.fn();
    render(<main><FlowExplainer story={platformFlowStories.alerts} autoPlay={false} /><article className="alert-card" data-alert-status="OPEN"><div className="alert-lifecycle">OPEN</div><button onClick={acknowledge}>Acknowledge SIM-1</button></article></main>);
    fireEvent.click(screen.getByRole("button", { name: "Go to step 3: Acknowledge" }));
    expect(document.querySelector("article")).toHaveClass("flow-spotlight-target");
    expect(acknowledge).not.toHaveBeenCalled();
  });

  it("provides a complete narrative for every operational and warehouse area", () => {
    expect(Object.keys(platformFlowStories)).toEqual(["overview", "sites", "readings", "alerts", "analytics"]);
    expect(Object.keys(dwFlowStories)).toEqual(["overview", "sources", "ingestion", "quality", "etl", "model", "olap", "analytics", "lectures"]);
    for (const story of [homeFlowStory, ...Object.values(platformFlowStories), ...Object.values(dwFlowStories)]) {
      expect(story.steps.length).toBeGreaterThanOrEqual(4);
      for (const step of story.steps) {
        expect(step.description.length).toBeGreaterThan(60);
        expect(step.input).not.toBe(step.output);
      }
    }
  });
});
