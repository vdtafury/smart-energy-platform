import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AseShell } from "@/components/ase/ase-shell";
import "@/components/ase/ase.css";
import "@/app/precision-tracks.css";

export const metadata: Metadata = {
  title: { default: "Advanced Software Engineering | Smart Energy Platform", template: "%s | Smart Energy ASE" },
  description: "Independent ASE presentation: requirements, balanced DFDs, UML, modular architecture, OO patterns, state behavior, security, testing and CI evidence.",
};

export default function SoftwareEngineeringLayout({ children }: { children: ReactNode }) {
  return <AseShell>{children}</AseShell>;
}
