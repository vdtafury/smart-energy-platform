"use client";

import { Play, Presentation } from "lucide-react";
import { usePathname } from "next/navigation";
import { usePresentation } from "./presentation-context";

export function PresentationButton() {
  const { start } = usePresentation();
  return <button type="button" className="button button--primary presentation-start" onClick={start}><Play size={16} fill="currentColor" aria-hidden="true" /><span>Present the project</span><small>08 scenes</small></button>;
}

export function PresentationLauncher() {
  const pathname = usePathname();
  const { start } = usePresentation();
  if (pathname === "/") return null;
  return <button type="button" className="presentation-launcher" onClick={start}><Presentation size={17} aria-hidden="true" /><span>Present</span><small>Guided tour</small></button>;
}
