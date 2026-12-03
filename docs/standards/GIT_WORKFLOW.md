# Git & Collaboration Workflow Standards

> **Academic Basis:** ASE Objectives #9 & #16 (`Lecture 0 - CourseOverview.pdf`, p. 4, p. 10, p. 17).  
> **Note:** Replaces the legacy student plan's fixed nightly merge schedule with a **quality-gated, milestone-based** workflow.

---

## 1. Branching Model

- **`main` is always clean, verified, and deployable/demo-ready.** No direct pushes to `main`.
- Create short-lived, bounded feature branches from `main` using lowercase kebab-case:
  - `feat/<scope>-<short-desc>` (e.g., `feat/backend-site-isolation`, `feat/dw-star-schema`)
  - `fix/<scope>-<short-desc>` (e.g., `fix/etl-quarantine-null-ts`)
  - `docs/<scope>-<short-desc>` (e.g., `docs/adr-0003-review`)
  - `test/<scope>-<short-desc>` (e.g., `test/alerts-state-transitions`)
  - `chore/<scope>-<short-desc>` (e.g., `chore/ci-python-lint`)

---

## 2. Conventional Commit Messages

Format: `<type>(<scope>): <imperative summary>`

- Allowed types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `perf`.
- Allowed scopes: `foundation`, `backend`, `db`, `etl`, `analytics`, `infra`, `presentation`, `docs`, `tests`.
- Example: `feat(backend): enforce site-level isolation on equipment queries`
- Keep commits atomic: one logical change per commit so Git history serves as clear academic collaboration evidence.

---

## 3. Pull Request & Review Checklist

Every PR targeting `main` MUST include:
1. Linked Requirement ID(s) (`FR-*`, `NFR-*`, `DW-*`, `ASE-*`) and ADR(s) if applicable.
2. Summary of files changed and contract impact (`INTEGRATION_CONTRACTS.md`).
3. Actual verification commands executed and observed results (never assumed).
4. Completed handoff notes (`docs/templates/AGENT_HANDOFF.md`) when AI agents participated.
5. Passing automated CI checks (`docs/standards/QUALITY_GATES.md`) and at least one peer/architect review.

---

## 4. Merge Strategy & Parallel Agent Rules

- Prefer **Squash and Merge** (or clean rebase + merge commit) so `main` retains a readable, bisectable history.
- **Parallel Agent Coordination:** Two agents MUST NEVER edit the same module or shared contract file simultaneously. Assign disjoint file ownership explicitly via `docs/templates/AGENT_TASK.md`.
- **Conflict Resolution:** Rebase feature branches onto latest `main`, resolve conflicts deliberately without discarding partner tests or migrations, and re-run all affected quality gates before merging.
- **Branch Protection Recommendation (GitHub):** Enable PR required, passing status checks required, and disallow force-pushes on `main`.
