export const flowTargets: Record<string, Record<string, string>> = {
  "platform-overview": {
    source: ".source-health-grid, .platform-panel", validate: ".platform-table", persist: ".platform-table",
    publish: ".stream-control-bar, .platform-table", analyze: ".platform-metrics-grid",
  },
  "platform-sites": {
    site: ".site-card, .platform-metrics-grid", equipment: ".site-card__equipment, .site-card",
    meter: ".site-card__meters, .site-card", scope: ".platform-role-badge, .role-selector",
  },
  "platform-readings": {
    receive: ".source-card-grid", normalize: ".reading-filters", deduplicate: ".platform-table",
    commit: ".platform-table", emit: ".stream-control-bar",
  },
  "platform-alerts": {
    threshold: ".alert-card", open: ".alert-card[data-alert-status='OPEN'] .alert-lifecycle", acknowledge: ".alert-card[data-alert-status='OPEN']", resolve: ".alert-card[data-alert-status='ACKNOWLEDGED']",
  },
  "platform-analytics": {
    accepted: ".reading-filters, .platform-metrics-grid", aggregate: ".energy-chart, .platform-panel",
    context: ".platform-metrics-grid", decision: ".platform-panel",
  },
  "dw-sources": {
    raw: ".dw-source-explorer__sources", adapter: ".dw-source-explorer", canonical: ".dw-mapping-lines", lineage: ".dw-source-explorer__note",
  },
  "dw-ingestion": {
    acquire: ".dw-ingestion-lab", authorize: ".dw-ingestion-lab__stages", normalize: ".dw-ingestion-lab__records",
    commit: ".dw-ingestion-contract", publish: ".dw-ingestion-lab__footer",
  },
  "dw-quality": {
    validate: ".dw-quality-lab", classify: ".dw-quality-equation", quarantine: ".dw-quality-lab__detail",
    reconcile: ".dw-quality-verdict", replay: ".dw-quality-lab__sum",
  },
  "dw-etl": {
    watermark: ".dw-watermark-card", extract: ".dw-replay-lab", transform: ".dw-replay-lab__steps",
    load: ".dw-replay-lab__result", replay: ".dw-replay-proof",
  },
  "dw-model": {
    dimensions: ".dw-schema-explorer", datetime: ".dw-dimension-node--date", meter: ".dw-dimension-node--meter",
    fact: ".dw-fact-node", star: ".dw-star-map",
  },
  "dw-olap": {
    facts: ".dw-olap-studio", slice: ".dw-olap-studio__operations button:nth-child(3)",
    dice: ".dw-olap-studio__operations button:nth-child(4)", rollup: ".dw-olap-studio__operations button:nth-child(1)",
    drilldown: ".dw-olap-studio__operations button:nth-child(2)", pivot: ".dw-olap-studio__operations button:nth-child(5)",
  },
  "dw-analytics": {
    facts: ".dw-metric-grid", aggregate: ".dw-load-chart", compare: ".dw-site-insight", decision: ".dw-decision-grid",
  },
  "dw-lectures": {
    concept: ".dw-lecture-explorer", implementation: ".dw-lecture-list", evidence: ".dw-citation-register", explain: ".dw-oral-defense",
  },
};
