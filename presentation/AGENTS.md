# Product & Presentation Frontend Scope

> Inherits all rules from [`../AGENTS.md`](../AGENTS.md). Current architecture: [`ADR-0009`](../docs/architecture/decisions/ADR-0009-independent-product-and-course-experiences.md) and [`ADR-0010`](../docs/architecture/decisions/ADR-0010-simulation-first-multi-source-streaming.md).

## Subsystem Boundary

- `/platform` is the independent core product workspace; `/data-warehouse` and `/software-engineering` are independent presentation hierarchies.
- `/` is a launcher only. Never merge the two course presentations or force them through one shared narrative/navigation flow.
- Shared code is limited to branding, design tokens, low-level UI primitives, and verification tooling—not shared course chapters.
- Do not add Supabase, public API dependencies, real authentication, or persistent user data without an approved requirement and ADR update.
- Swagger/Postman remain operational API proof; Power BI remains the required BI artifact unless the owner explicitly approves a change.

## Evidence & Content Rules

- Never present simulated streaming, role preview, synthetic analytics, or transform-only output as live backend/online integration.
- Every metric must link to an executed check or canonical artifact and show its verification scope nearby.
- Never invent lecture/page citations, test results, backend states, external-source connectivity, or deployment states.
- Keep content and sequencing synchronized with `STORYBOARD.md` and the current ADRs.

## Frontend Quality Rules

- Prefer static rendering, local assets, optimized fonts, CSS/SVG diagrams, and explanation-led motion.
- Streaming controls must be genuinely usable and automatic streaming must respect reduced-motion preferences.
- Preserve keyboard navigation, responsive layouts, accessible names, and route independence.
- Run `npm run check` and `npm audit --audit-level=high` after changes; report only actually observed results.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
