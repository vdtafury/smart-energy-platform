# Documentation Standards

> **Purpose:** Ensure all repository documentation remains accurate, non-duplicative, traceable to academic concepts, and synchronized with reality.

---

## 1. Core Rules

1. **Single Source of Truth:** Every standard, contract, ADR, or requirement lives in ONE canonical file. Other documents link to it rather than copying paragraphs.
2. **Truthful Status Labeling:** Every document header or table MUST clearly distinguish:
   - `IMPLEMENTED & VERIFIED` — Code/SQL exists in `smart-energy-platform/` and has been executed/tested.
   - `PROPOSED` — Architectural or requirement candidate awaiting approval.
   - `PLANNED` — Approved scope not yet implemented.
   - `SIMULATED / SYNTHETIC` — Demo adapter or generated fixture data.
3. **Three-Way Academic Attribution:** Whenever citing a requirement or design choice, distinguish:
   - **Official Academic Requirement** (with exact source filename and slide/page number).
   - **Project-Specific Requirement** (Smart Energy domain scope).
   - **Engineering Recommendation** (quality practice added beyond syllabus).

---

## 2. Required Documentation Per New Feature

Before a feature meets Definition of Done (`DEFINITION_OF_DONE.md`), update:
- **Requirements & Traceability:** Link the feature's `FR-*` / `DW-*` ID in `docs/requirements/TRACEABILITY_MATRIX.md`.
- **Contracts:** Update `docs/architecture/INTEGRATION_CONTRACTS.md` and OpenAPI annotations if any endpoint, payload, or shared table/view changed.
- **Diagrams:** Update affected Mermaid/SVG diagrams (DFD, UML, Star Schema) in `docs/` so diagrams never drift from code (avoiding broken image links or stale diagrams).
- **ADRs:** Record any non-trivial architectural decision using `docs/templates/ADR_TEMPLATE.md` and register it in `docs/architecture/decisions/README.md`.
- **READMEs & Commands:** Update `docs/development/COMMANDS_REFERENCE.md` whenever a new build, migration, ETL, or test command is introduced.

---

## 3. Markdown Conventions

- Use clean GitHub-Flavored Markdown with a single `# H1` title per document.
- Use relative links (`./...`, `../...`) for all intra-repository references so `.github/workflows/foundation-checks.yml` can verify link integrity automatically.
- Keep Mermaid diagrams syntactically valid and quote node labels containing parentheses or special characters.
