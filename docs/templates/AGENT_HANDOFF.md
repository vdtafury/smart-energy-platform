# Agent Task Handoff Report

> Complete this template at the end of every agent work session or Pull Request so the next human or AI agent can resume seamlessly without prior chat history.

---

## 1. Task Metadata
- **Task ID / Branch:** `[e.g., TASK-001 / feat/backend-bootstrap]`
- **Agent / Role:** `[Role / Model]`
- **Date:** `YYYY-MM-DD`
- **Overall Status:** `Completed` | `Partially Completed` | `Blocked` | `Unverified`

## 2. Task Objective & Related Requirements
- **Objective:** ...
- **Requirement IDs:** `[FR-*, NFR-*, DW-*, ASE-*]`
- **Related ADRs:** `[ADR-XXXX]`

## 3. Files Inspected
- `path/to/file` — reason inspected

## 4. Files Created / Modified
- `path/to/file` — summary of change

## 5. Architectural Decisions & Assumptions
- List any proposed ADRs created or assumptions surfaced (never hide silent assumptions).

## 6. Dependencies & Contract Impact
- Did this change touch `INTEGRATION_CONTRACTS.md`, REST `/api/v1/`, `op.*`, or `dw.*`? (`Yes/No` + details)

## 7. Verification & Tests Executed
- **Commands Run:**
  ```bash
  # exact command executed
  ```
- **Observed Results:** `[Exact pass/fail output — never claim unexecuted checks passed]`

## 8. Status Breakdown & Known Limitations
- **Completed & Verified:** ...
- **Partially Completed:** ...
- **Blocked:** ...
- **Unverified:** ...
- **Technical Debt / Risks Added:** `[Link to TECHNICAL_DEBT.md / ENGINEERING_RISKS.md if any]`

## 9. Recommended Next Action
- Clear, bounded next step for the next agent or project owner.
