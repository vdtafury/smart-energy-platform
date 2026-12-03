# AGENTS.md — Infrastructure & DevOps Scope (`infrastructure/`)

> Inherits all rules from [`../AGENTS.md`](../AGENTS.md). Follow these infrastructure and CI/CD rules.

---

## 1. Subsystem Ownership

`infrastructure/` owns local container orchestration (Docker Compose), environment bootstrap scripts, database initialization helpers, and deployment/operations documentation.

## 2. Apple Silicon & Reproducibility Guardrails

- **Primary Developer Hardware:** Apple Silicon MacBook Pro (`M1 Pro`, `16 GB` unified memory, `arm64` macOS).
- **Verify Before Committing:** Any container image (especially SQL Server vs. Azure SQL Edge or Rosetta-emulated `linux/amd64`) MUST be explicitly verified for Apple Silicon compatibility and memory footprint before being marked supported.
- **Zero Hardcoded Secrets:** Reference `.env` variables only; provide safe `CHANGE_ME_*` placeholders in `../.env.example`. Never commit real credentials or disable TLS verification in production-like profiles without explicit local-dev scoping.
- **Honest CI:** Never add GitHub Actions jobs that silently pass with dummy `echo` commands or claim to test modules that do not exist yet.

## 3. Prerequisite ADRs & References

- `ADR-0008` (Local container & CI strategy)
- [`../docs/development/REPRODUCIBLE_ENVIRONMENT.md`](../docs/development/REPRODUCIBLE_ENVIRONMENT.md)
- [`../docs/standards/QUALITY_GATES.md`](../docs/standards/QUALITY_GATES.md)
- [`../docs/standards/SECURITY_STANDARDS.md`](../docs/standards/SECURITY_STANDARDS.md)
