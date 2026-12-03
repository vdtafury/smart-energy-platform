import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import "./platform.css";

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
  colorScheme: "dark",
  themeColor: "#07110f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body id="top">{children}</body>
    </html>
  );
}
