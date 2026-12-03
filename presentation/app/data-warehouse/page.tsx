import type { Metadata } from "next";
import { TrackLanding } from "@/components/track-landing";

export const metadata: Metadata = {
  title: "Data Warehouse Presentation — Smart Energy",
  description: "The independent Data Warehouse presentation track for the Smart Energy Platform.",
};

export default function DataWarehouseTrackPage() {
  return (
    <TrackLanding
      trackNumber="02"
      eyebrow="DATA WAREHOUSE · INDEPENDENT TRACK"
      title="From diverse sources to governed insight."
      description="A standalone presentation for the Data Warehouse course. Its pages, lecture connections, demonstrations, and evidence will be built independently from the core product and the ASE presentation."
      chapters={[
        "Business questions, diverse sources, and source-to-target mapping",
        "Staging, normalization, data quality, and quarantine",
        "Fact grain, conformed dimensions, and the star schema",
        "Incremental ETL, watermarks, idempotency, and reconciliation",
        "OLAP operations, managerial insights, and Power BI evidence",
      ]}
    />
  );
}
