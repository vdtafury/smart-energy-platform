"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { type DeckTrack, TrackDeck } from "./track-deck";
import { PresentationDeck } from "./presentation-deck";

type PresentationContextValue = { start: (track?: DeckTrack) => void };
const PresentationContext = createContext<PresentationContextValue | null>(null);

export function PresentationProvider({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<DeckTrack | null>(null);

  function start(next: DeckTrack = "project") {
    setTrack(next);
    if (document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  }

  return <PresentationContext.Provider value={{ start }}>
    {children}
    {track === "project" && <PresentationDeck onExit={() => setTrack(null)} />}
    {track && track !== "project" && <TrackDeck track={track} onExit={() => setTrack(null)} />}
  </PresentationContext.Provider>;
}

export function usePresentation() {
  const context = useContext(PresentationContext);
  if (!context) throw new Error("usePresentation must be used inside PresentationProvider");
  return context;
}
