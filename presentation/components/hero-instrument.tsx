const steps = [
  { number: "01", title: "Sources", detail: "Seven JSON and CSV adapters for synthetic telemetry and measured archives." },
  { number: "02", title: "Operational API", detail: "Authentication, validation, exact-retry handling, and threshold alerts." },
  { number: "03", title: "PostgreSQL", detail: "Durable readings with original observation time and source lineage." },
  { number: "04", title: "Data Warehouse", detail: "Repeatable ETL, reconciliation, dimensional analysis, and OLAP." },
];

export function HeroInstrument() {
  return (
    <section className="system-overview" aria-label="Platform architecture at a glance">
      <div className="system-overview__header">
        <div><span>PLATFORM OVERVIEW</span><h2>One canonical reading model.</h2></div>
        <small>V008</small>
      </div>
      <div className="system-overview__flow">
        {steps.map((step) => (
          <div className="system-overview__step" key={step.number}>
            <span>{step.number}</span>
            <div><h3>{step.title}</h3><p>{step.detail}</p></div>
          </div>
        ))}
      </div>
      <div className="system-overview__footer">
        <strong>3,456 archived measurements</strong>
        <span>HTTP → PostgreSQL → ETL verified</span>
      </div>
    </section>
  );
}
