# Engineering Principles

> **Owner:** Principal Architecture Baseline (`docs/standards/`)  
> **Scope:** Applies to every module, script, SQL migration, test, and document inside `smart-energy-platform/`.

---

## 1. Core Priority Hierarchy

When engineering trade-offs arise, resolve them strictly in this order:
1. **Academic Correctness & Clarity:** Visibly and accurately apply concepts taught in ASE and DW.
2. **Architectural & Data Integrity:** Preserve clean OLTP/OLAP separation, contract boundaries, and zero silent data loss.
3. **Reliability & Testability:** Every business rule, API behavior, and ETL transformation must be objectively verifiable.
4. **Simplicity & Maintainability:** Prefer clear, modular code over clever abstractions or unnecessary tools.
5. **Performance & Optimization:** Optimize only based on measured bottlenecks or well-understood analytical access patterns.

---

## 2. Ten Non-Negotiable Principles

1. **Curriculum-Grounded Engineering:** Before adding a pattern, tool, or framework, answer: *Which requirement or course concept justifies this?*
2. **Separation of Concerns & Modularity:** Every module has one cohesive domain responsibility (`site`, `equipment`, `meter`, `ingestion`, `rules`, `alerts`, `security`, `etl`, `warehouse`, `analytics`). No circular dependencies.
3. **Contract-First Integration:** Operational and analytical components communicate solely through explicitly documented, versioned contracts (`docs/architecture/INTEGRATION_CONTRACTS.md`).
4. **Explicit Error Handling & Fail-Safe Behavior:** Never swallow exceptions silently. Reject malformed operational input with clear HTTP status codes; quarantine bad ETL rows with structured reason codes and reconciliation counts.
5. **Security by Design:** Treat every external input as untrusted. Enforce authentication, role checks, site-level data isolation, parameterized queries, and zero hardcoded secrets from day one.
6. **Honest Status Reporting:** Never claim unimplemented features exist or unexecuted tests passed. Separate `Implemented & Verified`, `Planned`, and `Simulated` unambiguously.
7. **Deterministic Reproducibility:** Synthetic datasets, database migrations, ETL reruns, and tests must produce repeatable results across compatible machines (starting with Apple Silicon macOS).
8. **Justified Reuse Over Blind Copying:** Reuse patterns and ideas selectively; never import unverified or broken code from legacy student archives.
9. **Living Documentation:** Code changes that affect contracts, schemas, or workflows must update documentation in the same change set.
10. **Quality-Driven Progression:** Advance milestones only when acceptance criteria and quality gates pass — never bypass verification to meet arbitrary time targets.
