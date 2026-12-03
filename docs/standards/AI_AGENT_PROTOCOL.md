# AI Agent Collaboration & Execution Protocol

> **Purpose:** Guarantee deterministic, conflict-free, auditable collaboration when multiple AI agents (potentially using different models and independent chat sessions) work on `smart-energy-platform/`.

---

## 1. The Mandatory 11-Step Engineering Change Protocol

Every AI agent MUST execute these steps in order for every task:

1. **Read Root Instructions:** Read `AGENTS.md` in the repository root.
2. **Read Scoped Instructions:** Read the `AGENTS.md` inside every subsystem directory you will inspect or modify (`backend/`, `data-platform/`, `infrastructure/`, `tests/`, `docs/`).
3. **Understand Requirements:** Inspect `docs/requirements/` and any linked task brief (`docs/templates/AGENT_TASK.md`) to confirm exact requirement IDs and out-of-scope boundaries.
4. **Inspect Current Reality:** Read existing files, ADRs (`docs/architecture/decisions/`), and `docs/FOUNDATION_VALIDATION_REPORT.md`. Never assume a planned file or module already exists.
5. **Identify Affected Modules & Contracts:** Check `docs/architecture/INTEGRATION_CONTRACTS.md` and `docs/architecture/ARCHITECTURE_GOVERNANCE.md` for shared schemas, API payloads, or cross-module boundaries.
6. **Propose Before Non-Trivial Edits:** For any architectural choice, schema change, dependency addition, or multi-module refactor, state the proposal, alternatives, and trade-offs first and wait for approval (create a `Proposed` ADR if applicable).
7. **Identify Risks & Dependencies:** Cross-check `docs/project/ENGINEERING_RISKS.md` and `docs/project/TECHNICAL_DEBT.md` for blockers or prerequisite ADRs.
8. **Implement Approved Scope Only:** Make minimal, clean, standards-compliant edits strictly within your assigned ownership boundary. Never touch legacy student folders (`../Smart Energy/`, `../Smart-Energy-Data-Pipeline/`, `../smart-energy-management/`) or `../analysis/`.
9. **Validate With Real Execution:** Run all applicable formatters, linters, link checkers, builds, and tests. Record exact commands and outputs.
10. **Synchronize Documentation:** Update traceability, contracts, commands, and debt/risk registers as required by `DOCUMENTATION_STANDARDS.md`.
11. **Report Honestly & Hand Off:** Produce a structured handoff (`docs/templates/AGENT_HANDOFF.md`) classifying every item clearly as:
    - **Completed** (implemented AND verified by execution)
    - **Partially Completed** (state exact remaining gap)
    - **Blocked** (state exact missing decision, prerequisite ADR, or environment constraint)
    - **Unverified** (state why execution could not occur)

---

## 2. Parallel Agent Conflict-Prevention Rules

- **Strict Ownership:** Every assigned task (`AGENT_TASK.md`) MUST list explicit owned paths and explicit out-of-scope paths.
- **Shared Contract Lock:** Changes to `INTEGRATION_CONTRACTS.md`, `op.*`/`dw.*` DDL, or `AGENTS.md` MUST be serialized through architectural review, never edited concurrently by two agents.
- **No Silent Assumptions:** If a requirement, grain, threshold, or schema detail is missing, stop and record it in `../analysis/OPEN_QUESTIONS.md` (or a new ADR/handoff blocker) rather than guessing.
- **Self-Contained Handoff:** Assume the next agent has **zero access** to your conversation transcript; every decision, file path, test command, and open issue must live in the repository files and handoff report.
