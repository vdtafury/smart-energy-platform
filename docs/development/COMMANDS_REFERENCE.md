# Development & Verification Commands Reference

> **Honesty Rule:** Commands are strictly split into **Executable Today (Foundation)** and **Planned (Post-ADR Approval)**. Never document a command as runnable until its target exists and has been executed.

---

## 1. Executable Today — Foundation Verification Commands

Run from `smart-energy-platform/`:

### Check complete repository tree
```bash
find . -maxdepth 5 -not -path './.git/*' -not -name '.git' | sort
```

### Run local mirror of CI Foundation Hygiene Checks (`QG-01`, `QG-02`, `QG-03`)
```bash
python3 - <<'EOF'
import re, sys
from pathlib import Path

link_re = re.compile(r'\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)')
broken = []
checked = 0
for md in sorted(Path(".").rglob("*.md")):
    for target in link_re.findall(md.read_text(encoding="utf-8")):
        if target.startswith(("http://", "https://", "mailto:", "file://")):
            continue
        checked += 1
        if not (md.parent / target).resolve().exists():
            broken.append((str(md), target))
if broken:
    print("BROKEN LINKS:", broken)
    sys.exit(1)

forbidden = [str(p) for p in Path(".").rglob("*") if p.name in {".env", ".env.local", ".env.prod"}]
if forbidden:
    print("FORBIDDEN ENV FILES:", forbidden)
    sys.exit(1)

print(f"OK: Checked {checked} relative links; 0 broken; 0 secret .env files.")
EOF
```

### Validate GitHub Actions Workflow YAML Syntax (macOS built-in Ruby YAML)
```bash
ruby -ryaml -e "YAML.load_file('.github/workflows/foundation-checks.yml'); puts 'YAML OK'"
```

---

## 2. Executable Today — Presentation Frontend (`TR-002` / ADR-0007)

Run from `smart-energy-platform/presentation/` with Node.js 22:

### Install the exact locked dependency tree
```bash
npm ci
```

### Start the local development preview
```bash
npm run dev
```

The server binds to `0.0.0.0:3000`.

### Run all presentation quality gates
```bash
npm run check
npm audit --audit-level=high
```

`npm run check` runs ESLint, strict TypeScript, Vitest interaction/content tests, and a production Next.js build. The individual `lint`, `typecheck`, `test`, and `build` scripts can also be run separately.

---

## 3. Planned Commands (Activated Only After Respective ADRs & Milestones)

| Subsystem | Planned Command | Prerequisite |
| :--- | :--- | :--- |
| Database container | `docker compose -f infrastructure/docker-compose.yml up -d` | `ADR-0003`, `ADR-0008` accepted |
| Schema migrations | Flyway migrate (`op.*` and `dw.*`) | `ADR-0004` accepted |
| Operational Backend build & tests | `cd backend && ./mvnw verify` | `ADR-0001`, `ADR-0002` accepted |
| Python ETL unit tests | `cd data-platform/etl && pytest` | `ADR-0005` accepted |
| Python ETL batch run | `cd data-platform/etl && python -m etl.pipeline` | `ADR-0005` accepted |
| Cross-cutting E2E verification | `pytest tests/` | Operational + ETL milestones completed |
