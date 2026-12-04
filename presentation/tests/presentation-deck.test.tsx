import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeckScene } from "@/components/presentation/deck-scenes";
import { PresentationDeck } from "@/components/presentation/presentation-deck";
import { deckSlides, tracedReading } from "@/content/presentation-deck";

describe("Presentation evidence scenes", () => {
  it("keeps the selected measured reading and its persisted fact identity explicit", () => {
    render(<DeckScene kind="star" tick={0} playing={false} speed={1} />);
    expect(screen.getByText(`source_reading_id = ${tracedReading.readingId}`)).toBeInTheDocument();
    expect(screen.getByText(`FACT ${tracedReading.factId} · BATCH VERIFIED`)).toBeInTheDocument();
    expect(screen.getByText("2006-12-16 · key 20061216")).toBeInTheDocument();
    expect(screen.getByText("16:27 UTC · key 1627")).toBeInTheDocument();
    expect(screen.getByText("Sceaux, France · key 4")).toBeInTheDocument();
    expect(screen.getByText("Residential aggregate · key 11")).toBeInTheDocument();
    expect(screen.getByText("UCI-SCEAUX-MAIN · key 11")).toBeInTheDocument();
    expect(screen.getByText("ARCHIVE-COST-NA / XXX · key 3")).toBeInTheDocument();
  });

  it("replays source, DTO, database, SSE, fact and chart before exact reconciliation", () => {
    const { rerender } = render(<DeckScene kind="decision" tick={0} playing speed={1} />);
    expect(screen.getByText("Source payload")).toBeInTheDocument();
    expect(screen.getByText(/16\/12\/2006 · 17:27 Europe\/Paris/)).toBeInTheDocument();

    rerender(<DeckScene kind="decision" tick={15} playing speed={1} />);
    expect(screen.getByText(/16:27 UTC → 0.0898 kWh/)).toBeInTheDocument();
    expect(screen.queryByText("3,456 = 3,456")).not.toBeInTheDocument();

    rerender(<DeckScene kind="decision" tick={18} playing={false} speed={1} />);
    expect(screen.getByText("3,456 = 3,456")).toBeInTheDocument();
    expect(screen.getByText("0 count difference · 0.0000 kWh energy difference · MATCHED")).toBeInTheDocument();
    expect(screen.getByText("Finite local replay · no live-device or public-redeployment claim")).toBeInTheDocument();
  });

  it("covers every approved chapter and all five OLAP operations", () => {
    expect(deckSlides.map((slide) => slide.chapter)).toEqual([
      "Ingestion", "Ingestion", "Operations", "Alerts", "ETL", "DW", "OLAP", "Decision",
    ]);
    render(<DeckScene kind="olap" tick={0} playing={false} speed={1} />);
    for (const operation of ["roll-up", "drill-down", "slice", "dice", "pivot"]) {
      expect(screen.getByRole("button", { name: operation })).toBeInTheDocument();
    }
  });

  it("waits for fullscreen exit before unmounting the deck and restoring the underlying page", async () => {
    const showModal = HTMLDialogElement.prototype.showModal;
    const close = HTMLDialogElement.prototype.close;
    const fullscreenDescriptor = Object.getOwnPropertyDescriptor(document, "fullscreenElement");
    const exitDescriptor = Object.getOwnPropertyDescriptor(document, "exitFullscreen");
    let settleFullscreen!: () => void;
    const fullscreenExit = new Promise<void>((resolve) => { settleFullscreen = resolve; });
    const exitFullscreen = vi.fn(() => fullscreenExit);
    const onExit = vi.fn();
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value: vi.fn(function (this: HTMLDialogElement) { this.open = true; }) });
    Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: vi.fn(function (this: HTMLDialogElement) { this.open = false; }) });
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => document.documentElement });
    Object.defineProperty(document, "exitFullscreen", { configurable: true, value: exitFullscreen });
    try {
      const view = render(<PresentationDeck onExit={onExit} />);
      fireEvent.click(screen.getByRole("button", { name: "Exit presentation" }));
      expect(exitFullscreen).toHaveBeenCalledTimes(1);
      expect(onExit).not.toHaveBeenCalled();
      await act(async () => { settleFullscreen(); await fullscreenExit; });
      expect(onExit).toHaveBeenCalledTimes(1);
      view.unmount();
    } finally {
      Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value: showModal });
      Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: close });
      if (fullscreenDescriptor) Object.defineProperty(document, "fullscreenElement", fullscreenDescriptor);
      else Reflect.deleteProperty(document, "fullscreenElement");
      if (exitDescriptor) Object.defineProperty(document, "exitFullscreen", exitDescriptor);
      else Reflect.deleteProperty(document, "exitFullscreen");
    }
  });
});
