export type DwChapter = {
  number: string;
  slug: string;
  shortTitle: string;
  title: string;
  description: string;
  dwIds: string[];
};

export const dwChapters: DwChapter[] = [
  {
    number: "01", slug: "sources", shortTitle: "Sources", title: "Sources & integration",
    description: "Heterogeneous evidence, one warehouse boundary, and a deliberate OLTP/OLAP separation.",
    dwIds: ["DW-01", "DW-02", "DW-03", "DW-04"],
  },
  {
    number: "02", slug: "ingestion", shortTitle: "Ingestion", title: "Ingestion & normalization",
    description: "Streaming and batch coexist without confusing an operational event with a warehouse fact.",
    dwIds: ["DW-03", "DW-04", "DW-05"],
  },
  {
    number: "03", slug: "quality", shortTitle: "Data quality", title: "Cleansing & quarantine",
    description: "Named rules, auditable rejects, and zero silently discarded rows.",
    dwIds: ["DW-05", "DW-06", "DW-11"],
  },
  {
    number: "04", slug: "etl", shortTitle: "Incremental ETL", title: "Watermarks & reconciliation",
    description: "Bounded extraction, monotonic checkpoints, exact replay, and mathematical balance.",
    dwIds: ["DW-05", "DW-06", "DW-11"],
  },
  {
    number: "05", slug: "model", shortTitle: "Star schema", title: "Grain & dimensional model",
    description: "One accepted source meter interval per fact, surrounded by six conformed dimensions; the executed snapshot uses 15-minute synthetic readings.",
    dwIds: ["DW-07", "DW-08", "DW-10"],
  },
  {
    number: "06", slug: "olap", shortTitle: "OLAP studio", title: "Multidimensional analysis",
    description: "Roll-up, drill-down, slice, dice, and pivot over executed PostgreSQL results.",
    dwIds: ["DW-09", "DW-10"],
  },
  {
    number: "07", slug: "analytics", shortTitle: "BI & decisions", title: "Analytics for action",
    description: "An executed SQL management view plus an authored PBIP source project, with Desktop evidence kept explicit.",
    dwIds: ["DW-10", "DW-12"],
  },
  {
    number: "08", slug: "lectures", shortTitle: "Lecture map", title: "Lecture & evidence map",
    description: "Every concept mapped to its implementation artifact, executed proof, and oral-defense answer.",
    dwIds: ["DW-01", "DW-02", "DW-03", "DW-04", "DW-05", "DW-06", "DW-07", "DW-08", "DW-09", "DW-10", "DW-11", "DW-12", "DW-13"],
  },
];

export function dwChapterHref(chapter: DwChapter) {
  return `/data-warehouse/${chapter.slug}`;
}

export function adjacentDwChapters(slug: string) {
  const index = dwChapters.findIndex((chapter) => chapter.slug === slug);
  return {
    current: dwChapters[index],
    previous: index > 0 ? dwChapters[index - 1] : null,
    next: index >= 0 && index < dwChapters.length - 1 ? dwChapters[index + 1] : null,
  };
}

export type DwSource = {
  id: string;
  name: string;
  location: string;
  mode: "STREAM" | "BATCH";
  transport: string;
  shape: string;
  identity: string;
  rawLabel: string;
  rawFields: string[];
  canonicalFields: string[];
  note: string;
  origin?: "SYNTHETIC" | "MEASURED_ARCHIVE";
};

export const dwSources: DwSource[] = [
  {
    id: "cairo-https", name: "Cairo Smart Meter Gateway", location: "Cairo", mode: "STREAM", transport: "HTTPS · JSON",
    shape: "Verbose event envelope", identity: "event_id", rawLabel: "JSON / provider fields",
    rawFields: ["event_id", "meter_id", "timestamp", "energy_kwh", "power_w", "voltage", "current"],
    canonicalFields: ["sourceEventId", "meterId", "readingTimestampUtc", "energyKwh", "powerW", "voltageV", "currentA"],
    note: "Real authenticated HTTP ingestion into op.*; measurements are synthetic.",
  },
  {
    id: "alex-edge", name: "Alexandria Edge Buffer", location: "Alexandria", mode: "STREAM", transport: "Edge buffer · compact JSON",
    shape: "Compact store-and-forward record", identity: "id", rawLabel: "Compact JSON / aliases",
    rawFields: ["id", "meter", "ts", "kwh", "w", "v", "a"],
    canonicalFields: ["sourceEventId", "meterId", "readingTimestampUtc", "energyKwh", "powerW", "voltageV", "currentA"],
    note: "Different field names, same canonical contract and source lineage.",
  },
  {
    id: "giza-scada", name: "Giza SCADA Adapter", location: "Giza", mode: "STREAM", transport: "SCADA · CSV over HTTP",
    shape: "Header + delimited record", identity: "event_id", rawLabel: "CSV / positional fields",
    rawFields: ["event_id", "meter_code", "recorded_at", "consumption", "power", "voltage", "current"],
    canonicalFields: ["sourceEventId", "meterCode → meterId", "readingTimestampUtc", "energyKwh", "powerW", "voltageV", "currentA"],
    note: "CSV shape is normalized before canonical validation and persistence.",
  },
  {
    id: "uci-sceaux-json", name: "UCI Sceaux Household Archive", location: "Sceaux, France", mode: "STREAM", transport: "HTTPS archive replay · semicolon text → JSON",
    shape: "One-minute household channels", identity: "event_id", rawLabel: "UCI text / measured channels", origin: "MEASURED_ARCHIVE",
    rawFields: ["event_id", "meter_id", "timestamp", "energy_kwh", "power_w", "voltage", "current"],
    canonicalFields: ["sourceEventId", "meterId", "readingTimestampUtc", "energyKwh", "powerW", "voltageV", "currentA"],
    note: "Real archived measurements, CC BY 4.0. Main interval energy and submeter average power are documented derivations; unmeasured submeter V/A stay null. Historical replay is not a live household connection.",
  },
  {
    id: "london-lcl-csv", name: "Low Carbon London Smart Meters", location: "London, UK", mode: "STREAM", transport: "HTTPS archive replay · source CSV",
    shape: "Half-hour energy-only record", identity: "event_id", rawLabel: "LCL CSV / kWh per half-hour", origin: "MEASURED_ARCHIVE",
    rawFields: ["event_id", "meter_code", "timestamp", "energy_kwh"],
    canonicalFields: ["sourceEventId", "meterCode → meterId", "readingTimestampUtc", "energyKwh"],
    note: "Real archived kWh, CC BY 4.0, from a documented mirror excerpt. Power, voltage, and current are not supplied and remain null; no EGP cost is estimated.",
  },
  {
    id: "ausgrid-nsw-json", name: "Ausgrid NSW Solar Home Load", location: "New South Wales, Australia", mode: "STREAM", transport: "HTTPS archive replay · hourly CSV → compact JSON",
    shape: "Hourly measured-load aggregate", identity: "id", rawLabel: "Compact JSON / hourly load", origin: "MEASURED_ARCHIVE",
    rawFields: ["id", "meter", "ts", "kwh", "w"],
    canonicalFields: ["sourceEventId", "meterId", "readingTimestampUtc", "energyKwh", "powerW"],
    note: "Ausgrid measured half-hours aggregated hourly by a documented third-party mirror, CC BY 3.0 AU. Load only enters consumption; PV stays outside consumption facts. V/A remain null.",
  },
  {
    id: "historian-csv", name: "Legacy Historian Extract", location: "All sites", mode: "BATCH", transport: "Scheduled CSV · 10K fixture",
    shape: "Canonical operational extract", identity: "source_reading_id", rawLabel: "Batch CSV / DW extract",
    rawFields: ["source_reading_id", "site_id", "equipment_id", "meter_id", "reading_timestamp_utc", "energy_kwh"],
    canonicalFields: ["source_reading_id", "source_site_id", "source_equipment_id", "source_meter_id", "reading_timestamp_utc", "energy_consumed_kwh"],
    note: "The verified 10,605-row ETL input. It is batch evidence, never a live stream.",
  },
];

export type DwDimension = {
  id: string;
  table: string;
  label: string;
  key: string;
  lineage: string;
  hierarchy: string;
  example: string;
  purpose: string;
};

export const dwDimensions: DwDimension[] = [
  {
    id: "date", table: "dw.dim_date", label: "Date", key: "date_key · YYYYMMDD", lineage: "reading_timestamp_utc → UTC calendar date",
    hierarchy: "Year → Quarter → Month → Day", example: "20261120 → 20 Nov 2026 · Friday",
    purpose: "Conformance for day, month, quarter, weekend, and time-series analysis.",
  },
  {
    id: "time", table: "dw.dim_time", label: "Time", key: "time_key · HHMM", lineage: "reading_timestamp_utc → UTC hour/minute",
    hierarchy: "Day period → Hour → source interval", example: "1415 → Afternoon · 15-minute synthetic snapshot",
    purpose: "96 executed time buckets support load shape, drill-down, and tariff analysis.",
  },
  {
    id: "site", table: "dw.dim_site", label: "Site", key: "site_key · surrogate", lineage: "op.sites.site_id → source_site_id",
    hierarchy: "Region → Site", example: "Greater Cairo → Cairo Industrial Plant",
    purpose: "A denormalized analytical site identity shared across energy facts.",
  },
  {
    id: "equipment", table: "dw.dim_equipment", label: "Equipment", key: "equipment_key · surrogate", lineage: "op.equipment.equipment_id → source_equipment_id",
    hierarchy: "Site → Equipment type → Equipment", example: "Cairo → HVAC → Central Chiller Unit A",
    purpose: "Supports hotspot analysis without joining operational transaction tables.",
  },
  {
    id: "meter", table: "dw.dim_meter", label: "Meter", key: "meter_key · surrogate", lineage: "op.meters.meter_id → source_meter_id",
    hierarchy: "Meter type → Smart meter", example: "MTR-101 · SMART_INTERVAL_15M · kWh",
    purpose: "Preserves the finest approved grain and natural-key uniqueness.",
  },
  {
    id: "tariff", table: "dw.dim_tariff", label: "Tariff", key: "tariff_key · surrogate", lineage: "UTC hour → effective time-of-use tariff",
    hierarchy: "Tariff type → Rate → Currency", example: "PEAK · 3.25 EGP/kWh · 12:00–21:59 UTC",
    purpose: "Turns kWh into traceable cost and separates peak from off-peak exposure.",
  },
];

export const olapSql = {
  rollup: `GROUP BY ROLLUP (s.region, s.site_name, e.equipment_type)
-- Equipment → Site → Region → Grand Total`,
  drilldown: `GROUP BY d.year_num, d.month_name, d.full_date,
         tm.day_period, tm.hour_num
-- Month → Day → Day period → Hour`,
  slice: `WHERE tf.tariff_type = 'PEAK'
GROUP BY s.site_name, e.equipment_name
-- One fixed dimension: tariff = PEAK`,
  dice: `WHERE s.city IN ('Cairo', 'Alexandria')
  AND e.equipment_type IN ('HVAC', 'Machinery')
  AND tm.day_period IN ('Afternoon', 'Evening')
-- A multi-dimensional sub-cube`,
  pivot: `SELECT * FROM dw.vw_site_period_pivot
-- Site rows × Night/Morning/Afternoon/Evening columns`,
} as const;

export type DwLectureMapping = {
  ids: string;
  concept: string;
  lecture: string;
  chapterSlug: string;
  application: string;
  artifact: string;
  evidence: string;
  status: "VERIFIED" | "IMPLEMENTED" | "OPTIONAL";
};

export const dwLectureMappings: DwLectureMapping[] = [
  {
    ids: "DW-01 · DW-02", concept: "DW purpose; OLTP vs. OLAP", lecture: "Lecture#0-Data Warehouse-Introduction.pdf · Course objectives; Weeks 1–2",
    chapterSlug: "sources", application: "Operational writes/alerts in op.* are separated from historical analytical facts in dw.*.",
    artifact: "V001–V002 · op.* / dw.*", evidence: "Clean migrations; 10,560 analytical facts loaded independently of the operational event stream.", status: "VERIFIED",
  },
  {
    ids: "DW-03", concept: "Warehouse layers and architecture", lecture: "Lecture#0 · Major Areas; Weeks 2–3. Assignment (2), p. 3 · Task 2: three-tier architecture (visually verified).",
    chapterSlug: "sources", application: "Sources/staging/DW database → SQL OLAP views → BI presentation.",
    artifact: "V002–V004 · semantic views", evidence: "Six dw.vw_* views queried against the populated snapshot.", status: "VERIFIED",
  },
  {
    ids: "DW-04", concept: "Heterogeneous sources and integration", lecture: "Lecture#1-DWIntroduction.pdf · Heterogeneous Information Sources; Warehousing Approach",
    chapterSlug: "sources", application: "Verbose JSON, compact JSON, SCADA CSV, and historian CSV share identifiers, UTC, units, and lineage.",
    artifact: "SourcePayloadNormalizer · V006", evidence: "Three real HTTP source shapes plus the 10K batch passed their respective tests.", status: "VERIFIED",
  },
  {
    ids: "DW-05", concept: "ETL extract, transform, load", lecture: "Lecture#0 · ETL Processes. Assignment (2), pp. 3–4 · Task 4: extract, transform, load (visually verified).",
    chapterSlug: "etl", application: "Bounded extract → quality gate → conformed keys → fact/quarantine load → watermark/reconciliation.",
    artifact: "data-platform/etl/pipeline.py", evidence: "Two complete PostgreSQL executions of the same 10,605-row batch.", status: "VERIFIED",
  },
  {
    ids: "DW-06", concept: "Cleaning, data quality, quarantine", lecture: "Lecture#0 · Data Cleaning and Quality; Week 12",
    chapterSlug: "quality", application: "Required fields, UTC parsing, non-negative measures, known entities, and natural-key deduplication.",
    artifact: "transform.py · dw.quarantine", evidence: "45 audited rejects: 20 duplicate, 12 negative, 8 unknown entity, 5 invalid timestamp.", status: "VERIFIED",
  },
  {
    ids: "DW-07", concept: "Fact grain and conformed dimensions", lecture: "Lecture#0 · Fact and Dimension Tables; Weeks 6–8. Assignment (2), p. 3 · Task 3: star schema (visually verified).",
    chapterSlug: "model", application: "One accepted source meter interval per fact; six conformed dimensions; 15-minute synthetic snapshot plus 1m/30m/1h real archive contracts.",
    artifact: "V002__create_dw_star_schema.sql", evidence: "11 date, 96 time, 3 site, 10 equipment, 10 meter, and 2 tariff rows — the batch touches 3 of the 6 registered sites and 10 of its 36 meters.", status: "VERIFIED",
  },
  {
    ids: "DW-08", concept: "Star vs. snowflake", lecture: "Lecture#0 · Star/Snowflake course objective",
    chapterSlug: "model", application: "Denormalized site/equipment dimensions reduce joins for this focused energy mart.",
    artifact: "DimSite · DimEquipment DDL", evidence: "The trade-off is explicit; no redundant second snowflake implementation is claimed.", status: "IMPLEMENTED",
  },
  {
    ids: "DW-09", concept: "Roll-up, drill-down, slice, dice, pivot", lecture: "Lecture#0 · OLAP operations; Week 10. Assignment (2), pp. 4–5 · Tasks 5–6: SQL and four OLAP examples (visually verified).",
    chapterSlug: "olap", application: "PostgreSQL ROLLUP/GROUPING SETS, predicates, and the site-period pivot view.",
    artifact: "data-platform/analytics/olap_queries.sql", evidence: "15 real ROLLUP rows plus executed slice, dice, drill-down, and pivot result sets.", status: "VERIFIED",
  },
  {
    ids: "DW-10", concept: "Implementation, storage, indexing", lecture: "Lecture#0 · DW Implementation; Week 11",
    chapterSlug: "model", application: "Composite date/site and site/equipment access paths plus tariff and batch indexes.",
    artifact: "V002 analytical indexes", evidence: "Indexes exist and match documented query paths; no unmeasured performance improvement is claimed.", status: "IMPLEMENTED",
  },
  {
    ids: "DW-11", concept: "Metadata, lineage, quality governance", lecture: "Lecture#0 · Metadata, Data Quality and Security; Week 12",
    chapterSlug: "lectures", application: "Source-to-target mapping, batch lineage, rejection codes, reconciliation, and data dictionary.",
    artifact: "V003 · V006 · INTEGRATION_CONTRACTS.md", evidence: "CountDiff = 0 and KwhDiff = 0 after exact replay.", status: "VERIFIED",
  },
  {
    ids: "DW-12", concept: "BI and managerial decision support", lecture: "Lecture#0 · BI Applications; Week 13; p. 13 Power BI. Assignment (2), p. 5 · Task 7: Power BI dashboard (visually verified).",
    chapterSlug: "analytics", application: "Site/equipment hotspots, peak-cost exposure, load shape, and quality action queue.",
    artifact: "dw.vw_* · powerbi/SmartEnergy.pbip · POWER_BI_INTEGRATION_GUIDE.md", evidence: "PBIP/PBIR/TMDL source and 19 DAX measures are authored; static contract and canonical PostgreSQL acceptance checks pass. Desktop refresh, rendered .pbix, screenshots, and Service publication remain unverified.", status: "IMPLEMENTED",
  },
  {
    ids: "DW-13", concept: "SCD, cloud, factless facts, emerging topics", lecture: "Lecture#0 · Major Areas; course-listed extension topics",
    chapterSlug: "lectures", application: "Recorded as possible extensions only when a reporting requirement justifies them.",
    artifact: "DATA_WAREHOUSE_REQUIREMENTS.md", evidence: "No SCD/cloud/mining implementation or advanced tuning result is claimed.", status: "OPTIONAL",
  },
];

export const dwDefenseQuestions = [
  { question: "What did the lecture teach?", answer: "Use the exact lecture title and concept in the mapping—not a generic definition detached from the course." },
  { question: "Why does Smart Energy need it?", answer: "Connect the concept to heterogeneous telemetry, historical energy questions, cost, quality, and facility decisions." },
  { question: "How was it applied?", answer: "Show the grain, canonical identifiers, transformation rule, dimension key, SQL view, or control-table decision." },
  { question: "Where is the artifact?", answer: "Open the named migration, Python transform, SQL query pack, view, or integration contract path." },
  { question: "How do we prove it works?", answer: "Use executed PostgreSQL counts, reconciliation, exact replay, OLAP output, or a named test—not a screenshot alone." },
];
