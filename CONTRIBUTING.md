# Contributing to Smart Energy Management System

Thank you for contributing to `smart-energy-platform/`. Whether you are a human team member or an AI coding agent, every contribution must uphold our **Engineering Constitution** (`docs/standards/`).

---

## Before You Start

1. Read [`README.md`](./README.md) and [`AGENTS.md`](./AGENTS.md).
2. Read the scoped `AGENTS.md` inside the directory you plan to modify.
3. Check [`docs/architecture/decisions/README.md`](./docs/architecture/decisions/README.md) to confirm relevant ADRs are `Accepted` before building dependent code.
4. Verify your local environment against [`docs/development/REPRODUCIBLE_ENVIRONMENT.md`](./docs/development/REPRODUCIBLE_ENVIRONMENT.md).

---

## Workflow Summary

1. **Scope First:** Start from an explicit requirement ID (`FR-*`, `NFR-*`, `DW-*`, `ASE-*`) or bounded task using [`docs/templates/AGENT_TASK.md`](./docs/templates/AGENT_TASK.md).
2. **Branch Cleanly:** Follow [`docs/standards/GIT_WORKFLOW.md`](./docs/standards/GIT_WORKFLOW.md) (never commit directly to `main`).
3. **Honor Contracts:** Never break shared operational/warehouse schemas or REST contracts without following [`docs/architecture/ARCHITECTURE_GOVERNANCE.md`](./docs/architecture/ARCHITECTURE_GOVERNANCE.md) and [`docs/architecture/INTEGRATION_CONTRACTS.md`](./docs/architecture/INTEGRATION_CONTRACTS.md).
4. **Verify Locally:** Run all applicable quality gates listed in [`docs/standards/QUALITY_GATES.md`](./docs/standards/QUALITY_GATES.md) and [`docs/development/COMMANDS_REFERENCE.md`](./docs/development/COMMANDS_REFERENCE.md).
5. **Meet Definition of Done:** Confirm every checklist item in [`docs/standards/DEFINITION_OF_DONE.md`](./docs/standards/DEFINITION_OF_DONE.md).
6. **Hand Off Cleanly:** Include a completed handoff summary based on [`docs/templates/AGENT_HANDOFF.md`](./docs/templates/AGENT_HANDOFF.md) in your PR description or session report.

---

## Execution Policy

We operate under a **Milestone-Based, Quality-Driven** model (`docs/project/EXECUTION_POLICY.md`):
- Do not sacrifice testing, security, or documentation to hit arbitrary time estimates.
- Report incomplete, blocked, or unverified work transparently.
