import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DwShell } from "@/components/dw/dw-shell";
import "@/components/dw/dw.css";
import "@/components/dw/dw-pages.css";
import "@/components/dw/dw-light.css";
import "@/app/precision-tracks.css";

export const metadata: Metadata = {
  title: {
    default: "Data Warehouse | Smart Energy Platform",
    template: "%s | Smart Energy DW",
  },
  description: "Independent DW presentation: source integration, quality, incremental ETL, star schema, OLAP, and BI with executed PostgreSQL evidence.",
};

export default function DataWarehouseLayout({ children }: { children: ReactNode }) {
  return <DwShell>{children}</DwShell>;
}
