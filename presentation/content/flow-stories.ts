export type FlowStep = {
  id: string;
  label: string;
  metric: string;
  title: string;
  description: string;
  input: string;
  output: string;
};

export type FlowStory = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  steps: FlowStep[];
};

export const homeFlowStory: FlowStory = {
  id: "project",
  eyebrow: "THE COMPLETE DATA JOURNEY",
  title: "Follow one reading from source to decision.",
  description: "A guided replay of the implemented operational and analytical path. The moving packet represents one measurement; every stage explains what changes and what remains intact.",
  steps: [
    { id: "sources", label: "Sources", metric: "7 adapters", title: "Different origins enter without losing their identity.", description: "Synthetic Egyptian telemetry and measured household archives use heterogeneous JSON and CSV layouts. Source IDs, provenance, observation time, and archive geography travel with every event.", input: "JSON · CSV · archive rows", output: "Source events" },
    { id: "transport", label: "Transport", metric: "Authenticated", title: "A producer submits a finite, reproducible replay.", description: "The producer sends each event through the same authenticated ingestion endpoints used by the operational platform. Historical archive replay is explicitly labeled; it is not presented as a live household connection.", input: "Source event + credential", output: "HTTP request" },
    { id: "validation", label: "Validation", metric: "Natural key", title: "The API normalizes meaning and rejects unsafe ambiguity.", description: "Source fields become one canonical contract. Exact natural-key retries are ignored, negative energy is rejected, missing channels stay null, and PV remains separate from household consumption.", input: "Heterogeneous fields", output: "Canonical reading" },
    { id: "database", label: "PostgreSQL", metric: "Transactional", title: "The reading, outcome, lineage, and alerts commit together.", description: "PostgreSQL stores the durable measurement and processing outcome. Original observation time remains distinct from replay reception time, while threshold rules can create durable alert records in the same operational flow.", input: "Canonical reading", output: "Durable reading + outcome" },
    { id: "publish", label: "SSE + UI", metric: "Post-commit", title: "Only a committed event is published to the workspace.", description: "Server-sent events update readings and alerts after persistence succeeds. If the stream disconnects, the interface labels its polling fallback instead of pretending that SSE is still connected.", input: "Committed event", output: "Visible workspace update" },
    { id: "warehouse", label: "ETL + DW", metric: "Double replay", title: "Operational evidence becomes analytical facts without double counting.", description: "The export reads persisted operational readings. ETL validates and loads a star schema, then a second identical run proves idempotency through one reconciliation result and exact count and kWh differences.", input: "3,456 archived readings", output: "3,456 facts · 0 diff" },
    { id: "decision", label: "Decision", metric: "OLAP + BI", title: "Analysis retains context instead of inventing convenient answers.", description: "Dimensions support slice, dice, roll-up, and drill-down by time, meter, and actual geography. Foreign archive energy receives no invented Egyptian tariff cost, and every reported total can be traced back to source lineage.", input: "Facts + dimensions", output: "Traceable energy insight" },
  ],
};

export const platformFlowStories: Record<string, FlowStory> = {
  overview: {
    id: "platform-overview", eyebrow: "OPERATIONAL PATH", title: "One reading, five accountable transitions.", description: "The operational workspace is the visible end of a persisted pipeline—not a browser-only animation.", steps: [
      { id: "source", label: "Source", metric: "Measured / synthetic", title: "Origin is established first.", description: "Every adapter declares whether its measurements are synthetic or archived real observations, keeping transport liveness separate from measurement origin.", input: "Source payload", output: "Typed source event" },
      { id: "validate", label: "Validate", metric: "Canonical contract", title: "Meaning is checked before storage.", description: "The API validates energy and required identity, maps optional channels without converting null to zero, and recognizes exact retries.", input: "Source event", output: "Validated reading" },
      { id: "persist", label: "Persist", metric: "PostgreSQL", title: "The operational record becomes durable.", description: "Readings, processing outcomes, source lineage, and triggered alerts are saved before the interface is notified.", input: "Validated reading", output: "Committed records" },
      { id: "publish", label: "Publish", metric: "SSE / polling", title: "The workspace reflects actual connection state.", description: "Post-commit SSE updates the visible event stream. A failed subscription becomes an explicit polling fallback with durable refreshes.", input: "Committed event", output: "Workspace event" },
      { id: "analyze", label: "Analyze", metric: "Operational context", title: "Current load and energy stay distinguishable.", description: "Accepted readings feed site, meter, alert, and energy views. Duplicate and rejected outcomes remain visible without inflating accepted-energy totals.", input: "Durable readings", output: "Operational overview" },
    ],
  },
  sites: {
    id: "platform-sites", eyebrow: "ASSET HIERARCHY", title: "From a physical site to an authorized meter view.", description: "The registry explains how source identity, assets, and site scope connect.", steps: [
      { id: "site", label: "Site", metric: "6 total", title: "Geography belongs to the observation.", description: "Egyptian synthetic sites remain separate from Sceaux, London, and New South Wales archive sites; foreign measurements are never relabeled as Egyptian infrastructure.", input: "Site registry", output: "Actual operating geography" },
      { id: "equipment", label: "Equipment", metric: "36 units", title: "Equipment gives the circuit an operational identity.", description: "Each site contains registered equipment. Unpublished household ratings remain explicitly unpublished instead of receiving invented industrial ratings.", input: "Site + asset definition", output: "Equipment hierarchy" },
      { id: "meter", label: "Meter", metric: "36 meters", title: "The meter is the canonical measurement boundary.", description: "Source meter codes resolve to canonical meter IDs so readings and warehouse facts can be traced to the same asset.", input: "Source meter code", output: "Canonical meter" },
      { id: "scope", label: "Authorize", metric: "Site-scoped", title: "Authorization filters the registry on the server.", description: "An administrator sees all sites. The Cairo operator receives only Cairo from Spring Security—not a browser role preview hiding other cards.", input: "User + site scope", output: "Authorized asset registry" },
    ],
  },
  readings: {
    id: "platform-readings", eyebrow: "INGESTION AND DELIVERY", title: "Watch a source event become a durable workspace row.", description: "The animation mirrors the authenticated ingestion and post-commit delivery order.", steps: [
      { id: "receive", label: "Receive", metric: "JSON / CSV", title: "The adapter accepts a source-specific layout.", description: "UCI, London, Ausgrid, and synthetic adapters preserve their distinct transport formats and source event IDs.", input: "Authenticated payload", output: "Source event" },
      { id: "normalize", label: "Normalize", metric: "UTC + kWh", title: "Fields become comparable without fabrication.", description: "Energy, power, voltage, current, and observation time map to the canonical DTO. Unmeasured optional channels remain null.", input: "Source fields", output: "Canonical DTO" },
      { id: "deduplicate", label: "Deduplicate", metric: "Exact retry", title: "A retry returns its original outcome.", description: "The source ID, source event ID, meter, and timestamp identity prevent an exact retry from creating another energy reading.", input: "Natural-key candidate", output: "New or duplicate outcome" },
      { id: "commit", label: "Commit", metric: "Durable", title: "The accepted reading is saved before publication.", description: "The database records the reading and its telemetry outcome. Historical observation time is not replaced with replay reception time.", input: "Accepted reading", output: "PostgreSQL row" },
      { id: "emit", label: "Emit", metric: "Post-commit SSE", title: "The normalized stream updates after commit.", description: "SSE delivers the persisted DTO to authenticated workspace subscribers, including source, meter, values, outcome, and triggered alerts.", input: "Committed DTO", output: "Visible stream row" },
    ],
  },
  alerts: {
    id: "platform-alerts", eyebrow: "ALERT LIFECYCLE", title: "A threshold event moves through an auditable lifecycle.", description: "Alert animation represents persisted workflow state, not a claim about household safety.", steps: [
      { id: "threshold", label: "Threshold", metric: "Per meter", title: "A reading crosses its configured rule.", description: "Meter-specific thresholds support different industrial and household grains without forcing one unrealistic limit onto every source.", input: "Accepted kWh + rule", output: "Triggered alert" },
      { id: "open", label: "Open", metric: "Needs review", title: "The new alert is durable and actionable.", description: "The alert stores measured energy, threshold, rule, meter, site, and creation time before appearing in the workspace.", input: "Triggered alert", output: "OPEN record" },
      { id: "acknowledge", label: "Acknowledge", metric: "Operator owned", title: "An authorized operator takes ownership.", description: "In live mode, the acknowledge action calls the authenticated API and records a valid OPEN to ACKNOWLEDGED transition; demo mode clearly labels its browser-only state.", input: "OPEN + operator", output: "ACKNOWLEDGED" },
      { id: "resolve", label: "Resolve", metric: "Terminal state", title: "Resolution survives a full reload.", description: "In live mode, the final transition is committed to PostgreSQL and restored after reload. In demo mode, the same valid transition is illustrated locally without claiming server persistence.", input: "ACKNOWLEDGED + note", output: "RESOLVED + audit" },
    ],
  },
  analytics: {
    id: "platform-analytics", eyebrow: "FROM READINGS TO CONTEXT", title: "Aggregation adds meaning without changing the measurements.", description: "Each analytical stage uses accepted durable readings and preserves source-specific context.", steps: [
      { id: "accepted", label: "Accepted", metric: "Outcome filter", title: "Only accepted readings enter energy totals.", description: "Duplicate and rejected outcomes remain operationally visible but cannot inflate consumption or load calculations.", input: "Telemetry outcomes", output: "Accepted readings" },
      { id: "aggregate", label: "Aggregate", metric: "Site + meter", title: "Energy and power are aggregated at their proper grain.", description: "Variable source intervals are not presented as one universal sampling rate; source metadata retains the original measurement grain.", input: "Accepted readings", output: "Load and energy series" },
      { id: "context", label: "Context", metric: "Tariff / geography", title: "Cost rules apply only where they belong.", description: "Egyptian synthetic readings can use configured EGP tariffs. Foreign archive rows explicitly remain without an invented Egyptian estimate.", input: "Series + source context", output: "Comparable analytics" },
      { id: "decision", label: "Decision", metric: "Traceable", title: "The visual answer can be traced back to readings.", description: "Peak windows, site comparisons, and cost labels remain connected to their underlying meters, timestamps, and source definitions.", input: "Analytical series", output: "Operational insight" },
    ],
  },
};

export const dwFlowStories: Record<string, FlowStory> = {
  overview: {
    id: "dw-overview", eyebrow: "WAREHOUSE NARRATIVE", title: "Follow evidence through the warehouse layers.", description: "A guided path from heterogeneous sources to governed analytical answers.", steps: [
      { id: "source", label: "Source", metric: "7 systems", title: "Acquire meaning before modeling tables.", description: "Source contracts preserve identifiers, timestamps, energy semantics, and lineage across synthetic and measured archives.", input: "Operational readings", output: "Source extract" },
      { id: "staging", label: "Staging", metric: "Batch lineage", title: "Landing keeps the batch auditable.", description: "Staging records retain source reading IDs and batch IDs so every transformed fact can be compared with its operational origin.", input: "Source extract", output: "Staged rows" },
      { id: "quality", label: "Quality", metric: "0 silent drops", title: "Clean and rejected rows take explicit paths.", description: "Validation routes malformed or unknown records to quarantine with reasons while valid readings continue to transformation.", input: "Staged rows", output: "Clean + quarantine" },
      { id: "star", label: "Star schema", metric: "1 fact grain", title: "Facts join conformed dimensions.", description: "One accepted source interval maps to one fact connected to date, time, site, equipment, meter, and tariff dimensions.", input: "Clean rows + dimensions", output: "Fact constellation" },
      { id: "insight", label: "OLAP + BI", metric: "Traceable", title: "Analytical forms answer different questions.", description: "Slice, dice, roll-up, drill-down, and pivot expose demand, geography, tariff, and quality without breaking source reconciliation.", input: "Facts + dimensions", output: "Decision-ready analysis" },
    ],
  },
  sources: {
    id: "dw-sources", eyebrow: "SOURCE INTEGRATION", title: "Watch raw fields acquire one governed meaning.", description: "The mapping animation preserves source identity while creating a canonical contract.", steps: [
      { id: "raw", label: "Raw source", metric: "JSON / CSV", title: "Each source begins with its own vocabulary.", description: "Source-specific field names, meter codes, intervals, and optional channels are inspected rather than assumed identical.", input: "Native source fields", output: "Understood source layout" },
      { id: "adapter", label: "Adapter", metric: "Source-aware", title: "An adapter performs explicit field mapping.", description: "Each mapping documents the source field and its canonical destination, including measured, derived, missing, and excluded values.", input: "Native fields + mapping", output: "Mapped candidates" },
      { id: "canonical", label: "Canonical", metric: "Shared contract", title: "Comparable readings keep their distinctions.", description: "UTC observation time, meter identity, kWh, optional channels, and provenance enter one model without filling unknown values with zero.", input: "Mapped candidates", output: "Canonical reading" },
      { id: "lineage", label: "Lineage", metric: "End-to-end", title: "The canonical value still points to its origin.", description: "Source event and reading IDs connect warehouse staging and facts back to the operational measurement and its derivation semantics.", input: "Canonical reading + IDs", output: "Traceable source contract" },
    ],
  },
  ingestion: {
    id: "dw-ingestion", eyebrow: "INGESTION BOUNDARY", title: "A reading crosses the operational boundary in order.", description: "The sequence makes authentication, normalization, persistence, and publication visibly distinct.", steps: [
      { id: "acquire", label: "Acquire", metric: "Push / batch", title: "Streaming and batch inputs remain different paths.", description: "Producers push telemetry through authenticated HTTP; scheduled files remain batch inputs and are not relabeled as live streams.", input: "Source records", output: "Acquisition request" },
      { id: "authorize", label: "Authorize", metric: "Site scope", title: "Identity and scope are checked at the server.", description: "Authentication verifies the caller and site authorization before operational writes are accepted.", input: "Request + identity", output: "Authorized request" },
      { id: "normalize", label: "Normalize", metric: "Canonical DTO", title: "The payload becomes one reading contract.", description: "Validation maps source fields, preserves null optional channels, detects natural-key retries, and separates observation from reception time.", input: "Authorized payload", output: "Validated reading" },
      { id: "commit", label: "Commit", metric: "Atomic", title: "Operational records persist before notification.", description: "The reading and telemetry outcome are saved transactionally, with triggered alerts created by the same operational flow.", input: "Validated reading", output: "Committed records" },
      { id: "publish", label: "Publish", metric: "Post-commit", title: "SSE announces only what actually persisted.", description: "Subscribers receive the durable DTO after commit, preventing a browser animation from presenting an unsaved event as fact.", input: "Committed DTO", output: "Domain event" },
    ],
  },
  quality: {
    id: "dw-quality", eyebrow: "DATA QUALITY", title: "Every input takes a visible quality path.", description: "Clean facts and quarantine reasons together account for the complete source count.", steps: [
      { id: "validate", label: "Validate", metric: "Rules + BVA", title: "Rules test values and required identity.", description: "Energy boundaries, timestamps, meter existence, and duplicate keys are checked explicitly rather than corrected silently.", input: "Staged input", output: "Rule outcomes" },
      { id: "classify", label: "Classify", metric: "Clean / invalid", title: "Each row receives a deterministic classification.", description: "Valid readings continue to transformation; malformed or unknown records are separated without disappearing from reconciliation.", input: "Rule outcomes", output: "Clean + rejected sets" },
      { id: "quarantine", label: "Quarantine", metric: "Reason coded", title: "Rejected evidence remains inspectable.", description: "Quarantine retains the rejected payload and named reason so data-quality failures can be counted, explained, and corrected.", input: "Rejected rows", output: "Quarantine records" },
      { id: "reconcile", label: "Reconcile", metric: "Count + kWh", title: "Source and target must balance exactly.", description: "Source count equals clean facts plus quarantine, while accepted source kWh is compared with target kWh using exact decimal arithmetic.", input: "Source + target + quarantine", output: "MATCHED / MISMATCH" },
      { id: "replay", label: "Replay", metric: "Idempotent", title: "Repeating the batch does not create new facts.", description: "The same batch runs again and updates the same reconciliation record, proving that retries do not double count energy.", input: "Identical batch", output: "Same balanced result" },
    ],
  },
  etl: {
    id: "dw-etl", eyebrow: "INCREMENTAL ETL", title: "A batch moves through a transactional, replayable pipeline.", description: "The animation separates watermarks, transformation, loading, and reconciliation.", steps: [
      { id: "watermark", label: "Watermark", metric: "Monotonic", title: "Incremental state identifies the next boundary.", description: "The pipeline tracks its previous position so later runs can advance without moving the high-water mark backward.", input: "Previous watermark", output: "Extraction boundary" },
      { id: "extract", label: "Extract", metric: "Source IDs", title: "Operational rows enter staging with lineage.", description: "The export includes source reading IDs and batch identity, allowing every staged row to be matched to its operational origin.", input: "Operational readings", output: "Staged batch" },
      { id: "transform", label: "Transform", metric: "Clean + quarantine", title: "Quality and dimensional mapping happen before load.", description: "Rows are validated, conformed to dimension keys, and assigned source-specific tariff semantics without manufacturing foreign EGP costs.", input: "Staged batch", output: "Load candidates" },
      { id: "load", label: "Load", metric: "Transactional", title: "Facts and governance records commit as one batch.", description: "The target load preserves one fact per source reading and updates the monotonic watermark only with the successful batch.", input: "Load candidates", output: "Facts + watermark" },
      { id: "replay", label: "Reconcile", metric: "Exact rerun", title: "The same batch proves idempotency.", description: "A second execution reconciles to the same fact count and kWh difference rather than inserting duplicate facts or a second audit result.", input: "Same batch ID", output: "0 count diff · 0 kWh diff" },
    ],
  },
  model: {
    id: "dw-model", eyebrow: "DIMENSIONAL MODEL", title: "Build a star around one explicit fact grain.", description: "Dimensions and lineage assemble around the accepted source interval.", steps: [
      { id: "dimensions", label: "Dimensions", metric: "Conformed", title: "Shared dimensions establish business context.", description: "Site, equipment, meter, and tariff definitions provide consistent descriptive context across analytical queries.", input: "Master reference data", output: "Conformed dimensions" },
      { id: "datetime", label: "Date + time", metric: "Original UTC", title: "Observation time drives analytical time keys.", description: "Date and time dimensions derive from the original measurement timestamp, not the later replay or ETL execution time.", input: "Observation timestamp", output: "Date + time keys" },
      { id: "meter", label: "Meter", metric: "Source lineage", title: "The fact retains its canonical measurement boundary.", description: "Source meter codes resolve to canonical meter keys while operational source IDs preserve end-to-end traceability.", input: "Meter + source IDs", output: "Meter and lineage keys" },
      { id: "fact", label: "Fact", metric: "1 interval / row", title: "One accepted source interval becomes one fact.", description: "Energy and optional channels attach to the appropriate dimension keys; variable source grains remain documented rather than flattened into a false universal rate.", input: "Clean reading + keys", output: "Energy fact" },
      { id: "star", label: "Star joins", metric: "Queryable", title: "The finished star supports consistent analysis.", description: "Facts join dimensions for site, equipment, meter, time, and tariff context while reconciliation can still compare source and target values.", input: "Facts + dimensions", output: "Dimensional model" },
    ],
  },
  olap: {
    id: "dw-olap", eyebrow: "OLAP OPERATIONS", title: "One fact set becomes several analytical perspectives.", description: "Each operation changes the query perspective—not the underlying measurements.", steps: [
      { id: "facts", label: "Fact set", metric: "Governed input", title: "Start with the same reconciled facts.", description: "Every OLAP operation begins from the governed fact table and its conformed dimensions, so alternate views remain comparable.", input: "Facts + dimensions", output: "Analytical cube" },
      { id: "slice", label: "Slice", metric: "One dimension", title: "Slice fixes one dimensional member.", description: "Selecting one site, tariff, or time member filters the cube while preserving the other analytical dimensions.", input: "Cube + member", output: "Sliced result" },
      { id: "dice", label: "Dice", metric: "Multiple filters", title: "Dice selects a specific subcube.", description: "Combining meter, time, and geography filters isolates a precise analytical region for focused comparison.", input: "Cube + filter set", output: "Diced subcube" },
      { id: "rollup", label: "Roll-up", metric: "Higher grain", title: "Roll-up summarizes detail into a broader grain.", description: "Aggregation moves from equipment to site and region, reducing detail without changing the governed source facts or their totals.", input: "Detailed cube", output: "Summary result" },
      { id: "drilldown", label: "Drill-down", metric: "Finer grain", title: "Drill-down returns from a summary to its underlying time detail.", description: "The executed view expands month to day, day period and hour, exposing finer records while preserving the same analytical lineage.", input: "Summary cube", output: "Detailed result" },
      { id: "pivot", label: "Pivot", metric: "Rotate axes", title: "Pivot changes how the answer is laid out.", description: "Dimensions rotate between rows and columns for comparison, and the visible result can be exported without changing its totals.", input: "Query result", output: "Pivot table + CSV" },
    ],
  },
  analytics: {
    id: "dw-analytics", eyebrow: "BUSINESS INTELLIGENCE", title: "Move from governed facts to a defensible decision.", description: "The analytical path retains actual time, geography, and tariff context.", steps: [
      { id: "facts", label: "Facts", metric: "Reconciled", title: "Begin with balanced analytical input.", description: "Only governed facts participate in BI aggregation; quarantine remains visible for quality analysis rather than being silently included.", input: "Warehouse facts", output: "Approved analytical set" },
      { id: "aggregate", label: "Aggregate", metric: "SUM / AVG", title: "Measures respond to the selected grain.", description: "Energy sums and load comparisons are calculated for the selected site, meter, and time grouping using exact source values.", input: "Approved facts", output: "Grouped measures" },
      { id: "compare", label: "Compare", metric: "Time / geography", title: "Dimensions reveal meaningful differences.", description: "Peak and off-peak behavior, site patterns, and actual archive geography can be compared without assigning foreign households Egyptian identities.", input: "Grouped measures", output: "Comparative views" },
      { id: "decision", label: "Decision", metric: "Traceable BI", title: "The final statement retains its evidence trail.", description: "A dashboard answer can be explained through its query, dimensions, facts, and source lineage—including where cost is intentionally not estimated.", input: "Comparative views", output: "Defensible energy insight" },
    ],
  },
  lectures: {
    id: "dw-lectures", eyebrow: "PRESENTATION GUIDE", title: "Turn implementation into a clear oral explanation.", description: "Each concept connects to code, executed evidence, and the answer it supports.", steps: [
      { id: "concept", label: "Concept", metric: "Learning goal", title: "Start with the problem the chapter solves.", description: "Define the source, quality, modeling, ETL, OLAP, or BI concept before introducing implementation terminology.", input: "Course objective", output: "Clear problem statement" },
      { id: "implementation", label: "Build", metric: "Repository path", title: "Show where the concept is implemented.", description: "Connect the explanation to the actual migration, transformation, smoke gate, or interface rather than presenting an isolated diagram.", input: "Problem statement", output: "Concrete implementation" },
      { id: "evidence", label: "Evidence", metric: "Executed result", title: "Demonstrate the behavior with a reproducible result.", description: "Use the recorded batch, exact reconciliation, replay, or browser interaction and distinguish executed evidence from static examples.", input: "Implementation + fixture", output: "Verified outcome" },
      { id: "explain", label: "Explain", metric: "Oral defense", title: "Finish with the trade-off and limitation.", description: "Explain why the design was chosen, what the evidence proves, and what remains outside scope such as public deployment or live physical devices.", input: "Verified outcome", output: "Defensible presentation" },
    ],
  },
};
