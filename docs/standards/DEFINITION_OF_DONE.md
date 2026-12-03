# Definition of Done (DoD)

> **Rule:** A feature, module, migration, ETL stage, or documentation deliverable is **NOT** done merely because code compiles or looks plausible. Every applicable condition below MUST be verified before declaring a task `Completed`.

---

## Mandatory Completion Checklist

- [ ] **1. Requirement & Academic Traceability:** Mapped to stable ID(s) in `docs/requirements/TRACEABILITY_MATRIX.md`, with explicit distinction between academic requirement, project scope, and engineering recommendation.
- [ ] **2. Architectural & Contract Compliance:** Complies with all `Accepted` ADRs, respects `op.*` vs. `dw.*` ownership boundaries (`ARCHITECTURE_STANDARDS.md`), and introduces zero unapproved breaking changes to `INTEGRATION_CONTRACTS.md`.
- [ ] **3. Clean Implementation:** Follows `CODING_STANDARDS.md`, `.editorconfig`, `DATABASE_STANDARDS.md`, and `API_STANDARDS.md`; contains zero hardcoded secrets, zero `System.out.println` / debug leftovers, and zero unverified copy-paste from legacy student archives.
- [ ] **4. Error Handling & Data Integrity:** Handles invalid inputs, edge cases, duplicates, and failure states explicitly (RFC 7807 API errors or `dw.Quarantine` + `dw.ReconciliationRuns`).
- [ ] **5. Security Verified:** Authentication, role checks, site-level isolation (`403` tests), parameterized SQL, and safe logging verified for every touched endpoint or query.
- [ ] **6. Automated Tests Executed & Passing:** Unit, boundary/equivalence (EP/BVA), state-transition, and integration tests (as applicable) written and **actually executed**, with observed pass/fail output reported.
- [ ] **7. Quality Gates Green:** All active checks in `docs/standards/QUALITY_GATES.md` and `.github/workflows/` pass cleanly.
- [ ] **8. Documentation & Diagrams Synchronized:** Relevant READMEs, OpenAPI annotations, data dictionary, Mermaid/SVG diagrams, and `COMMANDS_REFERENCE.md` updated in the same change set.
- [ ] **9. Honest Reporting & Handoff:** Remaining limitations, technical debt (`TECHNICAL_DEBT.md`), or unverified areas explicitly recorded using `docs/templates/AGENT_HANDOFF.md`.
