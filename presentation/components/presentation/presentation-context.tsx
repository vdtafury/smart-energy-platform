"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { PresentationDeck } from "./presentation-deck";

type PresentationContextValue = { start: () => void };
const PresentationContext = createContext<PresentationContextValue | null>(null);

export function PresentationProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  function start() {
    setOpen(true);
    if (document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  }

  return <PresentationContext.Provider value={{ start }}>
    {children}
    {open && <PresentationDeck onExit={() => setOpen(false)} />}
  </PresentationContext.Provider>;
}

export function usePresentation() {
  const context = useContext(PresentationContext);
  if (!context) throw new Error("usePresentation must be used inside PresentationProvider");
  return context;
}
