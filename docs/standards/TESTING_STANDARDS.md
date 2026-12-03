# Testing Standards

> **Purpose:** Align software and data verification directly with Prof. Dr. Farouk Ibrahim's **System Testing** syllabus (`Lectures-5 , 6 -System-Testing.pdf`) and Data Warehouse quality principles (`Lecture#0`, `Assignment (2)`).

---

## 1. Curriculum-Aligned Testing Levels & Techniques

We apply the professor's taught testing framework explicitly — not as buzzwords, but as named test suites:

| Level / Technique (Course Reference) | Applied Where in Smart Energy | Concrete Examples |
| :--- | :--- | :--- |
| **Static Verification** (Peer Review / Walkthrough / Inspection) | PR reviews, DFD balancing checks, SQL migration reviews, ADR reviews | Checklist review before merge; DFD Context↔Level-0 input/output conservation check. |
| **Unit Testing** (Isolated components) | `backend/src/test/` (JUnit 5), `data-platform/etl/tests/` (PyTest) | Rule evaluation logic, `AlertStatus` transitions, ETL transform/cleaning functions. |
| **Black-Box — Equivalence Partitioning (EP)** | Ingestion DTO validation, rule thresholds, ETL quality rules | `energyKwh`: Invalid `< 0` (`-0.5`), Valid `0..threshold` (`0.5`), Valid `> threshold` (`1.2`). |
| **Black-Box — Boundary Value Analysis (BVA)** | Numeric fields, threshold boundaries, pagination bounds | `min-1` (`-0.0001`), `min` (`0.0000`), `min+1` (`0.0001`), `threshold-0.0001`, `threshold`, `threshold+0.0001`. |
| **Black-Box — State Transition Testing** | `AlertLifecycleService` / `AlertStatus` | Valid: `OPEN → ACKNOWLEDGED`, `ACKNOWLEDGED → RESOLVED`, `OPEN → RESOLVED` (if approved). Invalid: `RESOLVED → OPEN`, `RESOLVED → ACKNOWLEDGED`, `ACKNOWLEDGED → OPEN`. |
| **White-Box — Statement & Decision Testing** | `SustainedHighConsumptionRule`, ETL quality routing, site-isolation guards | Force every `if/else` branch (mixed meters, null timestamp, insufficient history, exact consecutive count). |
| **Integration Testing** | API ↔ SQL Server `op.*`, ETL ↔ SQL Server `op.*`/`dw.*` | Unique constraint under concurrent duplicate requests; RBAC `403` site isolation; ETL watermark + quarantine + reconciliation round-trip. |
| **Smoke, Sanity & Regression** | Automated CI and pre-demo checks | Smoke: app boots + `/health` + 1 valid reading. Sanity: newly fixed defect re-verified. Regression: full automated suite after every change. |
| **System & UAT Scenarios** | `tests/` end-to-end suite (`DEMO_SCENARIO.md`) | Full 3-reading journey (valid + duplicate + negative) from `POST /api/v1/readings` through ETL to OLAP SQL query output. |

---

## 2. Test Naming & Organization

- **Java (JUnit 5):** `<UnitUnderTest>Test.java` (unit), `<Feature>IntegrationTest.java` (integration). Method pattern: `should<ExpectedBehavior>_when<Condition>()` (e.g., `shouldRejectTransition_whenAlertAlreadyResolved()`).
- **Python (PyTest):** `test_<module>.py`, functions `test_<behavior>_when_<condition>()`.
- **Test Data Provenance:** All test fixtures MUST be deterministic, self-contained, and clearly marked `SYNTHETIC`. Never depend on manually edited local DB state.

---

## 3. Mocking Policy & Coverage Philosophy

- **Mock Boundaries, Not Domain Logic:** Mock external/I/O seams (`NotificationSender`, repositories in pure unit tests). Do **not** mock database constraints when testing idempotency or SQL reconciliation — those require real DB integration tests.
- **No Arbitrary Vanity Coverage Numbers:** Instead of chasing a hollow 100% line-coverage badge (violating Testing Principle #2 & #7), require **risk-based completeness**: 100% of security authorization boundaries, idempotency paths, alert state transitions, rule decision branches, ETL quarantine rules, and reconciliation balance checks MUST have automated tests.

---

## 4. Defect Tracking & Honesty Rule

- Log defects using the course Bug Lifecycle (`New → Assigned → Open → Fixed → Pending Retest → Retest → Verified → Closed`, or `Reopened → Assigned` on failure).
- Never mark a test "passing" unless it was actually executed against the current code and its output observed.
