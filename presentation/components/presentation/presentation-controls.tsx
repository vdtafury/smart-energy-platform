"use client";

import { Play, Presentation } from "lucide-react";
import { usePathname } from "next/navigation";
import { usePresentation } from "./presentation-context";
import type { DeckTrack } from "./track-deck";

export function PresentationButton() {
  const { start } = usePresentation();
  return <button type="button" className="button button--primary presentation-start" onClick={() => start("project")}><Play size={16} fill="currentColor" aria-hidden="true" /><span>Present the project</span><small>08 scenes</small></button>;
}

const trackLabels: Record<string, { track: DeckTrack; label: string; hint: string }> = {
  "/data-warehouse": { track: "dw", label: "Present DW", hint: "9 chapters" },
  "/software-engineering": { track: "ase", label: "Present ASE", hint: "6 chapters" },
  "/platform": { track: "platform", label: "Present platform", hint: "5 screens" },
};

export function PresentationLauncher() {
  const pathname = usePathname();
  const { start } = usePresentation();
  if (pathname === "/") return null;
  const base = Object.keys(trackLabels).find((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (!base) return null;
  const { track, label, hint } = trackLabels[base];
  return (
    <button type="button" className="presentation-launcher" onClick={() => start(track)} aria-label={`${label}: open the ${track === "dw" ? "Data Warehouse" : track === "ase" ? "Software Engineering" : "Core platform"} presentation`}>
      <Presentation size={17} aria-hidden="true" />
      <span>{label}</span>
      <small>{hint}</small>
    </button>
  );
}
