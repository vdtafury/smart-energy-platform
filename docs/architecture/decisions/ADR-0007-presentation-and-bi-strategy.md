# ADR-0007: Presentation, API Demonstration, and BI Reporting Strategy

- **Status:** `Superseded by ADR-0009 for experience structure; Next.js stack retained`
- **Superseded By:** [`ADR-0009`](./ADR-0009-independent-product-and-course-experiences.md)
- **Date:** 2026-12-02; frontend revision accepted by the project owner on 2026-12-03
- **Deciders:** Project Owner & Engineering Architect
- **Related Requirements:** `ASE-18` (Presentation & Docs), `DW-12` (BI Dashboard), `TR-002` (Evaluator Walkthrough), `OQ-12`

---

## 1. Context

- `Lecture#0-Data Warehouse-Introduction.pdf` (p. 13) and `Assignment (2) DataWare house.pdf` (pp. 5–6, 15 marks) explicitly reference **Power BI** for interactive DW dashboards.
- The operational MVP continues to use **Swagger UI + Postman** for complete CRUD/API verification; the storytelling frontend is not a replacement CRUD client.
- The primary development machine is an **Apple Silicon MacBook Pro (macOS)** where **Power BI Desktop does not run natively**.
- The project owner rejected the original static HTML walkthrough and explicitly approved a polished, dedicated interactive experience that unifies the product, DW story, and ASE story in one website.

## 2. Problem Statement

How should the team present both the operational (ASE) and analytical (DW) halves of the project as one coherent, fast, visually excellent evaluator experience without adding unnecessary CRUD scope, weakening academic evidence, or becoming blocked by macOS Power BI limitations?

## 3. Considered Alternatives

### Option A — Swagger/Postman + Power BI + Zero-Build Static HTML/SVG Walkthrough
- **Pros:** Minimal build-chain overhead and offline portability.
- **Cons / Decision:** Rejected by the project owner on 2026-12-03 because the static prototype did not meet the required interaction, storytelling, or visual-quality bar.

### Option B — Full Custom CRUD + Analytics SPA
- **Pros:** One browser interface for every operational and analytical function.
- **Cons / Decision:** Rejected. It duplicates Swagger/Postman CRUD verification, adds substantial ungraded UI scope, and risks delaying the high-value narrative and evidence.

### Option C — Static Slides + Raw Terminal / Database Tools
- **Pros:** Conventional and requires no frontend implementation.
- **Cons / Decision:** Rejected because switching between artifacts fragments the evaluator's understanding of the end-to-end ASE ↔ DW journey.

### Option D — Dedicated Read-Only Next.js Storytelling Experience + Swagger/Postman + Power BI
- **Description:** Build a focused Next.js + TypeScript experience in `presentation/`, using Motion and custom SVG/CSS for explanation-led animation, Tailwind CSS for design-system implementation, and locally bundled fonts. Keep Swagger/Postman for operational API proof and Power BI for the required BI artifact.
- **Pros:** One coherent guided narrative; static rendering and Vercel previews; rich interactive diagrams without a full CRUD SPA; explicit synthetic/live/recorded evidence labels; reduced-motion and responsive-design support.
- **Cons / Trade-offs:** Requires frontend quality gates and disciplined content verification. A live public API/DB is optional and must not become a presentation-time single point of failure.

## 4. Accepted Decision

Adopt **Option D**. The first implementation milestone is the shared design system, homepage, and interactive five-stage `Signal → Ingestion → Alert → Warehouse → Insight` journey. Product UI chapters, DW chapters, and ASE chapters then build on that approved foundation.

The experience must remain read-only in its initial milestones and must distinguish:
- `Live` — an actually connected deployed API/data source.
- `Synthetic` — deterministic generated fixtures.
- `Recorded / Transform-verified` — captured output from an executed local check.

No status badge may imply a live integration that has not been executed and verified.

## 5. Rationale

This option maximizes evaluator clarity and visual quality while preserving the MVP boundary. It tells one shared story—one reading traveling through operational and analytical domains—rather than creating three disconnected presentations. Static generation, local assets, and a non-live fallback make the experience fast and resilient during the academic demonstration.

## 6. Consequences

- **Positive:** Premium unified experience; explicit curriculum mapping; reusable chapter and evidence components; Vercel preview deployment; no mandatory Supabase dependency.
- **Trade-offs:** Frontend linting, type checking, tests, accessibility, responsive behavior, and production builds become active quality gates.
- **BI Boundary:** Web visualizations explain and complement Power BI; they do not silently replace an explicitly required `.pbix` deliverable. Power BI may be embedded or evidenced through verified captures and the source file.
- **Data Boundary:** Supabase is not required for the storytelling experience. If a future live deployment needs managed PostgreSQL, it must retain the canonical `op.*` / `dw.*` schemas, migrations, and integration contracts.
- **Verification Boundary:** Homepage metrics must come from executed checks or canonical implementation artifacts, with their verification scope visible beside the numbers.
