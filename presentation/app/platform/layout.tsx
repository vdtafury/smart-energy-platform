import type { Metadata } from "next";
import { PlatformProvider } from "@/components/platform/platform-provider";
import { PlatformShell } from "@/components/platform/platform-shell";
import "@/app/precision-tracks.css";

export const metadata: Metadata = {
  title: "Operations Platform — Smart Energy",
  description: "Multi-source energy operations, streaming readings, alerts, sites, and analytics.",
};

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlatformProvider>
      <PlatformShell>{children}</PlatformShell>
    </PlatformProvider>
  );
}
