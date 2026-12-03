# Canonical System Modeling Diagrams (ASE & DW)

> **Curriculum Alignment:** Strictly follows **Prof. Dr. Farouk Ibrahim's** modeling rules across:
> - `Lecture 3 -  System modelling DFD.pdf` (Symbols, Verb Processes, Noun Flows/Stores, Two Arrows for Bidirectional, Explicit Balancing Conservation)
> - `Lecture 1 -ObjectOrientedConcepts.pdf` & `Lecture 0` (UML Class, Sequence, State Machine)
> - `Lecture#0-Data Warehouse-Introduction.pdf` & `Assignment (2)` (3-Tier DW Architecture & Star Schema)

---

## 1. ASE Context DFD (Process `0` — Zero Data Stores)

```mermaid
flowchart LR
    SM["Smart Meter"] -- "Meter Reading" --> SYS("0: Smart Energy Management System")
    SYS -- "Ingestion Ack" --> SM
    OP["Site Operator"] -- "Alert Action" --> SYS
    SYS -- "Alert Status" --> OP
    AN["Energy Analyst / Management"] -- "Query Filter" --> SYS
    SYS -- "BI Report" --> AN
```

---

## 2. ASE Balanced Level-0 DFD (4 Verb Processes, 2 Noun Stores)

```mermaid
flowchart LR
    SM["Smart Meter"] -- "Meter Reading" --> P1("1.0 Ingest and Validate Reading")
    P1 -- "Ingestion Ack" --> SM

    P1 -- "Validated Reading" --> P2("2.0 Evaluate Rules and Manage Alerts")
    P1 -- "Accepted Reading Record" --> D1[("D1: Operational Store (op.*)")]

    OP["Site Operator"] -- "Alert Action" --> P2
    P2 -- "Alert Status" --> OP
    P2 -- "Alert Record" --> D1
    D1 -- "Recent Meter History" --> P2

    D1 -- "Incremental Reading Batch" --> P3("3.0 Transform, Quarantine and Load Warehouse")
    P3 -- "Fact and Quarantine Records" --> D2[("D2: Energy Data Warehouse (dw.*)")]

    D2 -- "OLAP Analytical Views" --> P4("4.0 Generate OLAP and Cost Insights")
    AN["Energy Analyst / Management"] -- "Query Filter" --> P4
    P4 -- "BI Report" --> AN
```

### Explicit DFD Balancing Audit (Lecture 3, Slides 20–23)

| Boundary Level | External Inputs | External Outputs | Balancing Verdict |
| :--- | :--- | :--- | :--- |
| **Context DFD (`0`)** | 3 (`Meter Reading`, `Alert Action`, `Query Filter`) | 3 (`Ingestion Ack`, `Alert Status`, `BI Report`) | Baseline |
| **Level-0 DFD (`1.0`–`4.0`)** | 3 (`Meter Reading`, `Alert Action`, `Query Filter`) | 3 (`Ingestion Ack`, `Alert Status`, `BI Report`) | **BALANCED (3 == 3 in; 3 == 3 out)** |

**Rule Verification Checklist:** Every process has both input and output; all processes use verb phrases; all stores/entities/flows use noun phrases; zero entity→entity flows; zero entity→store direct flows; bidirectional store access uses two separate directed arrows.

---

## 3. ASE UML Class Diagram (Strategy Pattern + Adapter Pattern + State Machine)

```mermaid
classDiagram
    class ConsumptionRule {
        <<interface>>
        +ruleCode() String
        +evaluate(currentReading, recentHistory) RuleEvaluationResult
    }
    class ThresholdBreachRule {
        -thresholdKwh: BigDecimal
        +ruleCode() String
        +evaluate(currentReading, recentHistory) RuleEvaluationResult
    }
    class SustainedHighConsumptionRule {
        -thresholdKwh: BigDecimal
        -requiredConsecutiveCount: int
        +ruleCode() String
        +evaluate(currentReading, recentHistory) RuleEvaluationResult
    }
    class RuleEngineService {
        -rules: List~ConsumptionRule~
        +evaluateTriggered(current, history) List~RuleEvaluationResult~
    }
    class NotificationSender {
        <<interface>>
        +send(alert, correlationId) NotificationReceipt
    }
    class MockNotificationAdapter {
        +send(alert, correlationId) NotificationReceipt
    }
    class AlertLifecycleService {
        +createAlert(reading, eval) Alert
        +acknowledge(alertId, actor) Alert
        +resolve(alertId, actor, note) Alert
    }
    class AlertStatus {
        <<enumeration>>
        OPEN
        ACKNOWLEDGED
        RESOLVED
        +canTransitionTo(target) boolean
    }

    ConsumptionRule <|.. ThresholdBreachRule
    ConsumptionRule <|.. SustainedHighConsumptionRule
    RuleEngineService o--> ConsumptionRule : delegates polymorphically
    NotificationSender <|.. MockNotificationAdapter
    AlertLifecycleService --> NotificationSender : uses Adapter
    AlertLifecycleService --> AlertStatus : enforces transitions
```

---

## 4. ASE UML Sequence Diagram (Reading Ingestion → Rules → Alert Persistence → Simulated Notification)

```mermaid
sequenceDiagram
    participant Client as Smart Meter / Postman
    participant Ctrl as EnergyReadingController
    participant Auth as SiteAccessAuthorizationService
    participant Svc as EnergyReadingService
    participant Rules as RuleEngineService
    participant Alerts as AlertLifecycleService
    participant Notif as MockNotificationAdapter
    participant DB as PostgreSQL (op.*)

    Client->>Ctrl: POST /api/v1/readings (UTC payload)
    Ctrl->>Auth: assertCanAccessSite(auth, siteId)
    Auth-->>Ctrl: Authorized (or 403 Forbidden)
    Ctrl->>Svc: ingest(reading)
    Svc->>DB: Check / Insert op.energy_readings (UQ meter_id+ts)
    DB-->>Svc: Saved reading_id (or Duplicate caught)
    Svc->>Rules: evaluateTriggered(current, recentHistory)
    Rules-->>Svc: List<RuleEvaluationResult> (triggered)
    opt Rule Triggered
        Svc->>Alerts: createAlert(reading, eval)
        Alerts->>DB: INSERT op.alerts (OPEN)
        Alerts->>Notif: send(alert, correlationId)
        Notif-->>Alerts: NotificationReceipt (SIMULATED)
        Alerts->>DB: INSERT op.alert_notifications
        Alerts-->>Svc: Persisted Alert
    end
    Svc-->>Ctrl: IngestionOutcome (CREATED / DUPLICATE_IGNORED)
    Ctrl-->>Client: 201 Created (or 200 DUPLICATE_IGNORED)
```

---

## 5. ASE UML State Machine Diagram (Alert Lifecycle — `AlertStatus`)

```mermaid
stateDiagram-v2
    [*] --> OPEN : Rule Triggered
    OPEN --> ACKNOWLEDGED : acknowledge(actor)
    OPEN --> RESOLVED : resolve(actor, note)
    ACKNOWLEDGED --> RESOLVED : resolve(actor, note)
    RESOLVED --> [*]
```

---

## 6. DW 6-Dimension Star Schema (`dw.*` — 15-Minute Grain + Tariff Cost)

```mermaid
erDiagram
    FACT_ENERGY_CONSUMPTION {
        bigint energy_fact_key PK
        bigint source_reading_id UK
        int date_key FK
        int time_key FK
        int site_key FK
        int equipment_key FK
        int meter_key FK
        int tariff_key FK
        numeric energy_consumed_kwh
        numeric cost_amount_egp
        numeric power_w
        numeric voltage_v
        numeric current_a
        varchar batch_id
    }
    DIM_DATE ||--o{ FACT_ENERGY_CONSUMPTION : "date_key"
    DIM_TIME ||--o{ FACT_ENERGY_CONSUMPTION : "time_key"
    DIM_SITE ||--o{ FACT_ENERGY_CONSUMPTION : "site_key"
    DIM_EQUIPMENT ||--o{ FACT_ENERGY_CONSUMPTION : "equipment_key"
    DIM_METER ||--o{ FACT_ENERGY_CONSUMPTION : "meter_key"
    DIM_TARIFF ||--o{ FACT_ENERGY_CONSUMPTION : "tariff_key"
```
