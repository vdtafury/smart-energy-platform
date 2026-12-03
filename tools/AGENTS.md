# AGENTS.md — Verification & Producer Tools

- `tools/` contains runnable clients and verification utilities, not another backend or persistence layer.
- Producers must call the versioned Spring Boot API using environment-supplied credentials; never access `op.*` or `dw.*` directly.
- Synthetic measurements must remain explicitly labelled as synthetic. Do not describe them as physical meters or online feeds.
- Use only the Python standard library unless a dependency is justified and locked.
- Never print Authorization headers, passwords, connection strings, or full credential-bearing URLs.
- Add deterministic unit tests for payload shapes and retry behavior, and execute real HTTP smoke tests when a backend is available.
