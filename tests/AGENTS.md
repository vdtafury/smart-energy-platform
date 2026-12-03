# AGENTS.md — Cross-Cutting Testing Scope (`tests/`)

> Inherits all rules from [`../AGENTS.md`](../AGENTS.md).

---

## 1. Subsystem Ownership

While module-local unit tests live alongside their source (`backend/src/test/`, `data-platform/etl/tests/`), `tests/` owns cross-cutting verification suites that span boundaries:
- Operational-to-Analytical **Integration & Contract Tests** (verifying `INTEGRATION_CONTRACTS.md`).
- **API Functional, Security & Concurrency/Idempotency Tests** (Postman/Newman or pytest HTTP suites).
- **Data Quality & Reconciliation Acceptance Tests** (valid + duplicate + corrupt readings end-to-end).
- **End-to-End (E2E) Demo Scenario Verification** aligned with `../analysis/visual-presentation/DEMO_SCENARIO.md`.

## 2. Curriculum-Driven Testing Rules

Every test suite should explicitly document which course technique from Prof. Dr. Farouk Ibrahim's `Lectures-5 , 6 -System-Testing.pdf` it demonstrates:
- **Equivalence Partitioning (EP)** and **Boundary Value Analysis (BVA)** (`min-1, min, min+1, max-1, max, max+1`) for numeric energy readings and thresholds.
- **White-box Decision Testing** for conditional rule/ETL branches.
- **State Transition Testing** for alert lifecycle (`OPEN → ACKNOWLEDGED → RESOLVED` and illegal transitions).
- **Smoke, Sanity, and Regression** categorization.

## 3. Mandatory References

- [`../docs/standards/TESTING_STANDARDS.md`](../docs/standards/TESTING_STANDARDS.md)
- [`../docs/standards/QUALITY_GATES.md`](../docs/standards/QUALITY_GATES.md)
- [`../docs/standards/DEFINITION_OF_DONE.md`](../docs/standards/DEFINITION_OF_DONE.md)
