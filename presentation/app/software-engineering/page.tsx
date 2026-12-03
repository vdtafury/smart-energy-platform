import type { Metadata } from "next";
import { TrackLanding } from "@/components/track-landing";

export const metadata: Metadata = {
  title: "Advanced Software Engineering Presentation — Smart Energy",
  description: "The independent Advanced Software Engineering presentation track for the Smart Energy Platform.",
};

export default function SoftwareEngineeringTrackPage() {
  return (
    <TrackLanding
      trackNumber="03"
      eyebrow="ADVANCED SOFTWARE ENGINEERING · INDEPENDENT TRACK"
      title="The engineering behind trustworthy behavior."
      description="A standalone presentation for Advanced Software Engineering. Requirements, models, architecture, patterns, security, and test evidence will have their own dedicated explanation flow."
      chapters={[
        "Stakeholders and the four-type requirements model",
        "Balanced DFDs, use cases, UML classes, and sequences",
        "Modular architecture and object-oriented design patterns",
        "Idempotent ingestion, alert states, and site-level security",
        "EP/BVA, state-transition testing, CI, and quality gates",
      ]}
    />
  );
}
