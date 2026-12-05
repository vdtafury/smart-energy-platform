import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import "./platform.css";
import "./professional-light.css";
import "@/components/flow/flow-explainer.css";
import "@/components/flow/explanatory-motion.css";
import "@/components/presentation/presentation.css";
import "./precision-glass.css";
import "@/components/motion/signal-field.css";
import "@/components/motion/pipeline-field.css";
import { PresentationProvider } from "@/components/presentation/presentation-context";
import { PresentationLauncher } from "@/components/presentation/presentation-controls";

export const metadata: Metadata = {
  title: "Smart Energy Platform — From Signal to Decision",
  description:
    "An interactive academic story connecting operational energy management, data warehousing, and advanced software engineering.",
  applicationName: "Smart Energy Platform",
  keywords: [
    "smart energy",
    "data warehousing",
    "advanced software engineering",
    "ETL",
    "OLAP",
  ],
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f2f3f5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body id="top"><PresentationProvider>{children}<PresentationLauncher /></PresentationProvider></body>
    </html>
  );
}
