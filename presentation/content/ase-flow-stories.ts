import type { FlowStep, FlowStory } from "@/content/flow-stories";

function step(id: string, label: string, metric: string, title: string, description: string, input: string, output: string): FlowStep {
  return { id, label, metric, title, description, input, output };
}

export const aseFlowStories: Record<string, FlowStory> = {
  overview: {
    id: "ase-overview", eyebrow: "ASE / INDEPENDENT COURSE ROUTE", title: "Trace the system from a need to a passing check.", description: "The modeling language changes; the same Smart Energy problem remains visible throughout.",
    steps: [
      step("need", "Specify", "Observable need", "Start with a testable requirement.", "Business, stakeholder and solution requirements answer different questions. Draft scope and open performance targets remain visible.", "Stakeholder intent", "Acceptance criterion"),
      step("model", "Model", "DFD + UML", "Make flow and structure visible.", "Balanced DFDs explain system boundaries and data movement; UML explains responsibilities and time.", "System behavior", "Canonical models"),
      step("design", "Design", "Owned boundaries", "Protect domain behavior behind explicit interfaces.", "The UI does not own idempotency or alerts. Strategy, Adapter and Repository isolate specific variation.", "Responsibilities", "Modular implementation"),
      step("behavior", "Challenge", "Valid + invalid", "Include the refusal path.", "Duplicate ingestion, repeated acknowledgement, terminal alerts and cross-site requests are required negative cases.", "State + input", "Allowed or rejected"),
      step("verify", "Verify", "Executed checks", "Finish at an executable artifact.", "Focused JUnit, real PostgreSQL integration, post-commit SSE and four CI jobs make claims inspectable.", "Testable claim", "Observed evidence"),
    ],
  },
  requirements: {
    id: "ase-requirements", eyebrow: "01 / REQUIREMENTS", title: "Read a requirement as a contract for verification.", description: "Move from classification to acceptance, then inspect implementation and evidence boundaries.",
    steps: [
      step("types", "Classify", "Why · who · what", "Do not mix need, solution and quality.", "Business and stakeholder requirements express intent; functional and non-functional requirements describe the solution; transition requirements support evaluation.", "Unstructured need", "Requirement type"),
      step("catalogue", "Select", "Stable IDs", "Choose a concrete statement.", "Every requirement keeps its ID and type. Search and filters do not alter the canonical SRS baseline.", "BR · SR · FR · NFR · TR", "Selected requirement"),
      step("detail", "Inspect", "Acceptance", "Statement is not acceptance.", "The detail separates requirement wording, an observable criterion, source artifacts and verification scope.", "Requirement ID", "Verification contract"),
      step("baseline", "Govern", "Draft boundaries", "Keep unresolved approval visible.", "No stakeholder sign-off, performance benchmark or instructor approval is inferred from working code.", "Implemented evidence", "Honest status"),
    ],
  },
  modeling: {
    id: "ase-modeling", eyebrow: "02 / SYSTEM MODELS", title: "Use each model to answer a different question.", description: "Trace input, transformation, output, responsibility and timing without confusing one notation for another.",
    steps: [
      step("dfd", "Context", "System boundary", "Start with the system boundary.", "Producers submit telemetry and operators query the workspace; analytical processing reads operational history without owning operational writes.", "External actors", "Context DFD"),
      step("dfd", "Balance", "Five interfaces", "Decompose without losing external flow.", "The Level-0 view preserves all five external interface signatures. Internal processes add detail without changing the parent contract.", "Context flows", "Balanced Level-0 DFD"),
      step("uml", "Structure", "Responsibilities", "Assign behavior to explicit types.", "Services orchestrate; repositories persist; rules implement one interface; authorization protects site scope.", "Class selection", "Owned responsibility"),
      step("sequence", "Time", "Post-commit event", "Follow the event across collaborators.", "Submission is normalized, recorded and evaluated. Notification is explicitly simulated and SSE publishes only after transaction commit.", "Source command", "Ordered interaction"),
    ],
  },
  architecture: {
    id: "ase-architecture", eyebrow: "03 / ARCHITECTURE & PATTERNS", title: "Evaluate the boundary, not the buzzword.", description: "Inspect responsibility and dependency direction, then connect each pattern to the problem it solves.",
    steps: [
      step("layers", "Layers", "Five owners", "Choose a real responsibility boundary.", "Experience, API, domain services, operational persistence and analytical processing have different owners and dependencies.", "System module", "Explicit responsibility"),
      step("direction", "Direction", "No write-back", "The dependency rule protects ownership.", "History flows toward the warehouse, but domain write authority stays in the backend. Browser live calls pass through the same-origin BFF.", "op.* history", "Read-only analytical extract"),
      step("patterns", "Patterns", "Four concrete seams", "A pattern earns its place by isolating change.", "Strategy isolates rules, Adapter normalizes sources, Repository isolates persistence and injection supplies collaborators.", "Variation point", "Focused design pattern"),
      step("oo", "OO principles", "Executable OCP", "Polymorphism is demonstrated, not just named.", "The custom ConsumptionRule test exercises the unchanged engine; meter thresholds override defaults; state methods reject illegal transitions.", "Common interface", "Polymorphic behavior"),
    ],
  },
  behavior: {
    id: "ase-behavior", eyebrow: "04 / BEHAVIOR & SECURITY", title: "Test what the system must refuse as well as what it accepts.", description: "Explore duplicate handling, alert states and site authorization with local teaching models backed by real tests.",
    steps: [
      step("ingestion", "Ingest", "Identity first", "Identity precedes persistence.", "Valid new telemetry is accepted; invalid input is rejected; an exact source or natural-key retry is duplicate-ignored.", "Source attempt", "Accepted · duplicate · rejected"),
      step("alert", "States", "Terminal RESOLVED", "RESOLVED permits no further transition.", "OPEN can acknowledge or resolve. ACKNOWLEDGED can resolve. Repeating acknowledge and any transition from RESOLVED must fail.", "Alert + command", "Transition or domain error"),
      step("authorization", "Authorize", "Role + site", "Role is not the same as site scope.", "ADMIN crosses sites; Cairo SITE_USER accesses Site 1 but not Site 2. Anonymous transport requests receive 401.", "Actor + target site", "200 · 401 · 403"),
      step("security", "Boundaries", "Honest simulation", "Simulation and security claims stay separate.", "Notification is simulated, credentials are server-side and no real channel delivery is claimed. Role Preview is not production authentication.", "Threat + control", "Verified mitigation or open boundary"),
    ],
  },
  verification: {
    id: "ase-verification", eyebrow: "05 / VERIFICATION & CI", title: "Map each technique to a failure it can detect.", description: "Select a suite, inspect its assertions, then examine real integration and CI execution.",
    steps: [
      step("suites", "Techniques", "Five suites", "Choose a focused verification suite.", "EP partitions behavior, BVA probes strict threshold edges, state tests exercise illegal transitions and integration checks real infrastructure.", "Failure hypothesis", "Focused assertions"),
      step("bva", "Boundaries", "Strict >", "18.0000 is not above 18.0000.", "The threshold rule uses strict greater-than. Test just below, exactly at and just above the boundary in kWh.", "17.9999 · 18.0000 · 18.0001", "False · false · true"),
      step("ci", "Pipeline", "Four jobs", "Unit confidence is followed by integration proof.", "CI runs clean migrations, compiles and packages Spring, executes PostgreSQL/SSE smoke and independently validates frontend, ETL and archives.", "Current revision", "Executed quality gates"),
      step("boundaries", "Limitations", "No false green", "A green run does not prove every draft NFR.", "Performance benchmarking, public hosting, external notification delivery and physical live meters remain outside verified evidence.", "Verified evidence", "Explicit open scope"),
    ],
  },
};
