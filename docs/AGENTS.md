# AGENTS.md — Documentation & Governance Scope (`docs/`)

> Inherits all rules from [`../AGENTS.md`](../AGENTS.md).

---

## 1. Subsystem Ownership

`docs/` is the single source of truth for Engineering Standards, Architecture & ADRs, Data Governance, Requirements & Academic Traceability, Development Guides, Risk/Debt Registers, and Agent Templates.

## 2. Documentation Integrity Rules

- **Zero Drift:** Never document a planned capability as implemented. Use explicit status markers (`Proposed`, `Accepted`, `Implemented & Verified`, `Planned`, `Simulated`).
- **Zero Duplication:** Each policy has ONE canonical owner document. Link to it rather than copy-pasting paragraphs across files.
- **Academic Attribution Discipline:** Always distinguish:
  1. **Official Academic Requirement** (citing exact course filename & page/section).
  2. **Project-Specific Requirement** (Smart Energy domain scope).
  3. **Engineering Recommendation** (best practice added beyond syllabus).
- **Link Integrity:** Every relative Markdown link in `docs/` MUST resolve to an existing file (verified by `.github/workflows/foundation-checks.yml`).

## 3. Mandatory References

- [`./standards/DOCUMENTATION_STANDARDS.md`](./standards/DOCUMENTATION_STANDARDS.md)
- [`./architecture/ARCHITECTURE_GOVERNANCE.md`](./architecture/ARCHITECTURE_GOVERNANCE.md)
