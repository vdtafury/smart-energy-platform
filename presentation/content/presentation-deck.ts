export type DeckSceneKind = "source" | "canonical" | "commit" | "alert" | "etl" | "star" | "olap" | "decision";

export type DeckSlide = {
  id: string;
  chapter: "Ingestion" | "Operations" | "Alerts" | "ETL" | "DW" | "OLAP" | "Decision";
  eyebrow: string;
  title: string;
  caption: string;
  kind: DeckSceneKind;
  evidence: string;
  details: string[];
};

/**
 * One actual event from the checksummed UCI fixture and the executed full replay.
 * readingId 30 is evidence from that local replay, not a universal database ID.
 */
export const tracedReading = {
  source: "uci-sceaux-json",
  sourceName: "UCI Sceaux Household Archive",
  origin: "MEASURED ARCHIVE · FINITE REPLAY",
  eventId: "UCI-20061216T162700Z-MAIN",
  observedAt: "2006-12-16T16:27:00Z",
  localObservedAt: "2006-12-16 17:27 · Europe/Paris",
  meterId: 201,
  readingId: 30,
  factId: 44,
  dimensionKeys: { date: 20061216, time: 1627, site: 4, equipment: 11, meter: 11, tariff: 3 },
  equipment: "Residential aggregate",
  meterCode: "UCI-SCEAUX-MAIN",
  tariff: "ARCHIVE-COST-NA · XXX",
  energyKwh: "0.0898",
  powerW: "5388.000",
  voltageV: "233.740",
  currentA: "23.000",
  geography: "Sceaux, France",
  grain: "One measured minute",
  derivation: "5.388 measured mean kW × 1/60 h = 0.0898 kWh",
  batchId: "ETL-REAL-ARCHIVE-FULL-001",
} as const;

export const traceSeries = [
  { time: "16:24", energyKwh: 4.216 / 60, exact: "0.070266…" },
  { time: "16:25", energyKwh: 5.36 / 60, exact: "0.089333…" },
  { time: "16:26", energyKwh: 5.374 / 60, exact: "0.089566…" },
  { time: "16:27", energyKwh: 5.388 / 60, exact: "0.0898" },
  { time: "16:28", energyKwh: 3.666 / 60, exact: "0.0611" },
  { time: "16:29", energyKwh: 3.52 / 60, exact: "0.058666…" },
  { time: "16:30", energyKwh: 3.702 / 60, exact: "0.0617" },
  { time: "16:31", energyKwh: 3.7 / 60, exact: "0.061666…" },
] as const;

export const deckSlides: DeckSlide[] = [
  {
    id: "source", chapter: "Ingestion", eyebrow: "01 · SOURCE EVIDENCE", kind: "source",
    title: "A real household interval enters the system.",
    caption: "Identity, original time, geography, and measured values travel together.",
    evidence: "UCI archive · CC BY 4.0 · not a live household connection",
    details: [
      `Event ${tracedReading.eventId} comes from the checksummed UCI sample.`,
      `The source clock was ${tracedReading.localObservedAt}; the canonical observation instant is ${tracedReading.observedAt}.`,
      "The presentation replays a finite historical archive. It does not claim present-day device connectivity.",
    ],
  },
  {
    id: "canonical", chapter: "Ingestion", eyebrow: "02 · CANONICAL CONTRACT", kind: "canonical",
    title: "Normalization changes shape—not meaning.",
    caption: "Measured channels stay distinct, and the energy derivation remains inspectable.",
    evidence: tracedReading.derivation,
    details: [
      "Voltage and current are measured source fields; power is the measured mean kW expressed in watts.",
      "Interval energy is derived from measured mean kW × one hour/60. Observation time is never replaced by replay time.",
      "Natural-key identity prevents an exact retry from becoming another measurement.",
    ],
  },
  {
    id: "commit", chapter: "Operations", eyebrow: "03 · TRANSACTION → SSE", kind: "commit",
    title: "Persist first. Publish what actually committed.",
    caption: "PostgreSQL assigns the durable identity before the workspace receives the event.",
    evidence: `Executed local replay · op.energy_readings.reading_id = ${tracedReading.readingId}`,
    details: [
      "The accepted reading, outcome, lineage, and any triggered alerts follow the operational transaction.",
      "Post-commit SSE updates authenticated workspace subscribers; polling fallback is labeled when SSE is unavailable.",
      "Reading ID 30 belongs to the documented full local replay and is shown as evidence, not as a fixture inserted for this deck.",
    ],
  },
  {
    id: "alert", chapter: "Alerts", eyebrow: "04 · OPERATIONAL LIFECYCLE", kind: "alert",
    title: "A threshold becomes an accountable workflow.",
    caption: "Open → Acknowledged → Resolved, with authorization and valid transitions.",
    evidence: "ILLUSTRATIVE SYNTHETIC ALERT · separate from the traced UCI reading",
    details: [
      "The visual uses a deterministic synthetic threshold example so it is not confused with a household safety claim.",
      "Live mode persists transitions through the authenticated Spring API. Demo mode explicitly remains browser-only.",
      "The same operational rules enforce site scope and reject invalid lifecycle transitions.",
    ],
  },
  {
    id: "etl", chapter: "ETL", eyebrow: "05 · REPLAYABLE WAREHOUSE LOAD", kind: "etl",
    title: "Run the batch twice. Count the evidence once.",
    caption: "Natural keys and one reconciliation result make the exact replay idempotent.",
    evidence: "EXECUTED REAL-ARCHIVE DOUBLE ETL · 3,456 source events = 3,456 facts",
    details: [
      `Batch ${tracedReading.batchId} was exported from persisted operational readings, not directly from producer payloads.`,
      "The real-archive run produced 0 quarantine, count difference 0, and kWh difference 0.0000 with MATCHED reconciliation.",
      "Foreign archive facts retain their actual geography and receive no invented Egyptian tariff cost.",
    ],
  },
  {
    id: "star", chapter: "DW", eyebrow: "06 · DIMENSIONAL GRAIN", kind: "star",
    title: "One accepted interval becomes one traceable fact.",
    caption: "Six dimensions add context while source_reading_id preserves the route home.",
    evidence: `REAL TRACE · source_reading_id ${tracedReading.readingId} · ${tracedReading.grain}`,
    details: [
      "Date and time derive from the original UTC observation instant, not ETL execution time.",
      `Read-only PostgreSQL verification found energy_fact_key ${tracedReading.factId} for source_reading_id ${tracedReading.readingId}, with date/time keys 20061216/1627, site/equipment/meter/tariff keys 4/11/11/3, and 0.0898 kWh.`,
      `The joined dimensions resolve to Sceaux, Residential aggregate, ${tracedReading.meterCode}, and ARCHIVE-COST-NA (currency XXX); no EGP cost is invented.`,
      "The UCI source uses a one-minute grain. Other archives keep their own 30-minute or hourly grain.",
    ],
  },
  {
    id: "olap", chapter: "OLAP", eyebrow: "07 · ANALYTICAL PERSPECTIVES", kind: "olap",
    title: "Change the question—not the measurement.",
    caption: "Slice, dice, roll up, drill down, or pivot the same governed fact set.",
    evidence: "SCHEMATIC CUBE + EXECUTED SYNTHETIC SQL SNAPSHOT · kept separate from the UCI trace",
    details: [
      "The moving matrix is an explanatory schematic. The adjacent OLAP studio contains executed PostgreSQL result rows.",
      "The executed synthetic snapshot contains 10,560 facts and 45 quarantine rows; it is not relabeled as measured household evidence.",
      "Filters and CSV export operate on the visible executed result without manufacturing additional rows.",
    ],
  },
  {
    id: "decision", chapter: "Decision", eyebrow: "08 · SOURCE → BI → PROOF", kind: "decision",
    title: "Every reported number has a route back to its origin.",
    caption: "Operational evidence, analytical context, and limitations remain visible together.",
    evidence: "REAL UCI MINUTE SERIES · highlighted 16:27 event = 0.0898 kWh",
    details: [
      "The three measured archives reconcile 3,456 source events to 3,456 facts and 1,022.6984 kWh.",
      "The highlighted chart uses consecutive UCI main-meter intervals from the same checksummed source sample as the traced event.",
      "Public redeployment and live physical-device connectivity remain outside what this presentation claims.",
    ],
  },
];

export const deckChapters = ["Ingestion", "Operations", "Alerts", "ETL", "DW", "OLAP", "Decision"] as const;
