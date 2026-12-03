# ADR-0007: Presentation, API Demonstration, and BI Reporting Strategy

- **Status:** `Revised — Needs Frontend Stack Sign-Off` (Original static HTML prototype rejected by project owner on `2026-12-03`; dedicated interactive storytelling frontend to be selected and built separately)
- **Date:** 2026-12-02
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `ASE-18` (Presentation & Docs), `DW-12` (BI Dashboard), `OQ-12`, `../analysis/visual-presentation/`

---

## 1. Context

- `Lecture#0-Data Warehouse-Introduction.pdf` (p. 13) and `Assignment (2) DataWare house.pdf` (pp. 5–6, 15 marks) explicitly reference **Power BI** for interactive DW dashboards.
- The team MVP plan explicitly excludes building a full CRUD web frontend for ASE, relying on **Swagger UI + Postman**.
- The primary development machine is an **Apple Silicon MacBook Pro (macOS)** where **Power BI Desktop does not run natively**.
- Full analysis is documented in `../../analysis/visual-presentation/PRESENTATION_STRATEGY.md` and `TECHNOLOGY_RECOMMENDATION.md`.

## 2. Problem Statement

How should we visually present both the operational (ASE) and analytical (DW) halves of the project cleanly in 3 minutes without building an unnecessary CRUD SPA or getting blocked by macOS Power BI limitations?

## 3. Considered Alternatives

### Option A — 3-Layer Presentation Stack: Swagger UI/Postman + Power BI (via `dw.vw_*` Views) + Zero-Build Local HTML/SVG Walkthrough Shell (Recommended Proposal)
- **Description:**
  1. **Swagger UI + Postman** for live operational API calls (CRUD, ingestion, idempotency, alerts, `403` isolation).
  2. **Power BI** authored on Windows (teammate laptop or Windows VM) connected to canonical `dw.vw_*` views + published/captured for DW rubric compliance.
  3. **Dedicated Interactive Storytelling Frontend** in `presentation/` (stack to be selected with owner — e.g., React + animation library) delivering a guided visual story of the data journey, Star Schema, and curriculum mapping.
- **Pros:** Zero frontend build-chain overhead; works 100% offline on macOS and Windows; directly maps every visual element to Prof. Farouk's lecture concepts.
- **Cons / Risks:** Power BI `.pbix` authoring still requires brief access to a Windows environment (or teammate Windows machine).

### Option B — Full Custom React / Next.js Web Application
- **Description:** Build full CRUD + analytics frontend.
- **Pros:** Single unified browser UI.
- **Cons / Risks:** Violates MVP scope, consumes major engineering effort on ungraded UI boilerplate, and risks generic template clutter.

### Option C — Static Slides Only + Raw Terminal / SSMS
- **Description:** PowerPoint slides plus IDE/terminal switching.
- **Pros:** Zero presentation code.
- **Cons / Risks:** Hard for the professor to grasp the end-to-end ASE↔DW journey quickly; fragmented demo flow.

## 4. Proposed Decision

Adopt **Option A — Swagger UI/Postman + Power BI via `dw.vw_*` Views + Lightweight Static HTML/SVG Walkthrough Shell (`presentation/`)**.

## 5. Rationale

Delivers maximum clarity in 3 minutes while strictly honoring MVP boundaries, DW Power BI expectations, and Apple Silicon macOS portability.

## 6. Consequences

- **Positive:** Clean enterprise aesthetic, offline-safe live presentation, direct visual curriculum proof.
- **Trade-offs:** Must keep Walkthrough Shell status badges synced with verified implementation state (`DOCUMENTATION_STANDARDS.md`).
- **Required Follow-Up:** Confirm Power BI availability (`OQ-12`) before implementing BI views/dashboard.
