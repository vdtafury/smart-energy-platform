# Architecture Overview — Smart Energy Management System

> **Status:** `IMPLEMENTED ARCHITECTURE — ACCEPTED ADRs + EXECUTED APPLICATION/ETL EVIDENCE`
>
> **Important:** Technology decisions and their acceptance state live in [`./decisions/README.md`](./decisions/README.md). ADR-0001–0006 and ADR-0008 are accepted; ADR-0007 is superseded by accepted ADR-0009; ADR-0009–0011 govern the implemented independent experiences and live integration. Public deployment remains pending. Power BI PBIP/PBIR/TMDL source is authored and statically checked, while Desktop refresh/.pbix/screenshots/Service publication remain separate unverified artifacts.

---

## 1. System Boundary & Dual-Domain Model

The Smart Energy Management System unites two distinct academic and engineering responsibilities inside one coherent data lifecycle:

```text
+------------------------------------------------------------------------------+
|  DOMAIN 1: OPERATIONAL SYSTEM (ASE — OLTP)        [Owned by: backend/]       |
|                                                                              |
|  Smart Meters / Clients                                                      |
|        |  HTTPS REST (/api/v1/...) + RBAC & Site Isolation                   |
|        v                                                                     |
|  [Site/Equipment/Meter]  [Reading Ingestion & Idempotency]                   |
|                                     |                                        |
|                          [Extensible Rule Engine]                            |
|                                     |                                        |
|                      [Alert Lifecycle + Mock Notifier]                       |
|                                     |                                        |
|                         [Operational Store: op.*]                            |
+-------------------------------------+----------------------------------------+
                                      |
                 CONTROLLED READ-ONLY INTEGRATION CONTRACT
                 (docs/architecture/INTEGRATION_CONTRACTS.md)
                                      |
+-------------------------------------v----------------------------------------+
|  DOMAIN 2: ANALYTICAL PLATFORM (DW — OLAP)      [Owned by: data-platform/]   |
|                                                                              |
|  [Incremental Extract (Watermarks)] -> [Staging: dw.StgEnergyReadings]       |
|                                               |                              |
|                              [Cleanse / Normalize / Quality Gate]            |
|                                 |                         |                  |
|                                 | (Invalid / Negative)    v                  |
|                                 |               [dw.Quarantine]              |
|                                 v                                            |
|                   [Star Schema: dw.FactEnergyConsumption                     |
|                    + Conformed Dimensions (Date/Time/Site/Equip/Meter/...)]  |
|                                 |                                            |
|                    [Reconciliation: dw.ReconciliationRuns]                   |
|                                 |                                            |
|                   [SQL OLAP Views (dw.vw_*) -> Power BI / Insights]          |
+------------------------------------------------------------------------------+
```

---

## 2. Explicit Modeling Boundaries (Curriculum Alignment)

Per Prof. Dr. Farouk Ibrahim's lectures (`Lecture 3 -  System modelling DFD.pdf`, `Lecture 1 -ObjectOrientedConcepts.pdf`, `Lecture#0-Data Warehouse-Introduction.pdf`), three distinct diagram families are maintained separately without collapsing them into one blurry sketch:

1. **ASE Logical Process Views (DFDs):** Context DFD (`0`) and Balanced Level-0 / Level-1 DFDs showing external entities, verb-phrase processes, noun-phrase stores, and data flows (no timing or control flow).
2. **ASE Software Structure & Behavior Views (UML):** Use-Case diagram, Class diagram (rule strategy, notification adapter, domain entities), Sequence diagram (ingestion → rules → alert), and State Machine diagram (`OPEN → ACKNOWLEDGED → RESOLVED`).
3. **DW Dimensional & Integration Views:** 3-Tier DW Architecture diagram, Source-to-Target Mapping, and Star Schema diagram with explicit Fact Grain and Dimension Hierarchies.

---

## 3. Core Architectural Invariants

- **Strict OLTP / OLAP Separation:** Operational code never queries `dw.*`; ETL never writes to `op.*`; BI never queries `op.*` directly.
- **No Unjustified Distributed Overhead:** A Modular Monolith (`ADR-0001`) + batch ETL (`ADR-0005`) satisfies all course and domain needs cleanly without microservices, message brokers, or cloud lock-in.
- **Explicit Governance Over Silent Failure:** Every invalid row is quarantined with a reason code and reconciled mathematically (`Source = Loaded + Quarantined`).
- **Presentation Decoupling:** Operational API proof uses Swagger UI + Postman. The Next.js host contains three independent route hierarchies: the functional `/platform`, eight-chapter `/data-warehouse` presentation and five-chapter `/software-engineering` presentation. Power BI remains the required external BI artifact and will bind to `dw.vw_*`; the web explorers do not claim to replace it.
