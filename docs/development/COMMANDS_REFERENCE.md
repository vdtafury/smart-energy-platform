# Development & Verification Commands Reference

> **Honesty Rule:** The commands below target files that exist now. GitHub Actions has executed the backend, container, frontend and PostgreSQL/ETL gates; execution on the original Apple Silicon workstation is **not** freshly claimed. Local machine prerequisites are in [`REPRODUCIBLE_ENVIRONMENT.md`](./REPRODUCIBLE_ENVIRONMENT.md). Never commit real passwords or a local `.env` file.

---

## 1. Repository Hygiene & Documentation Links

Run from the repository root. The link check ignores generated dependency/build directories; the secret check inspects **tracked files**, so a legitimate ignored local `.env.local` is not confused with a committed secret.

```bash
python3 - <<'PY'
import re
import subprocess
import sys
from pathlib import Path

excluded = {".git", "node_modules", ".next", "dist", "build"}
link_re = re.compile(r"\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)")
broken = []
checked = 0
for md in sorted(Path(".").rglob("*.md")):
    if excluded.intersection(md.parts):
        continue
    for target in link_re.findall(md.read_text(encoding="utf-8")):
        if target.startswith(("http://", "https://", "mailto:", "file://")):
            continue
        checked += 1
        if not (md.parent / target).resolve().exists():
            broken.append((str(md), target))
if broken:
    for source, target in broken:
        print(f"BROKEN LINK: {source} -> {target}")
    sys.exit(1)

tracked = subprocess.check_output(["git", "ls-files"], text=True).splitlines()
forbidden = [path for path in tracked if Path(path).name in {".env", ".env.local", ".env.prod", ".env.production"}]
if forbidden:
    print("FORBIDDEN TRACKED ENV FILES:", forbidden)
    sys.exit(1)
print(f"OK: {checked} relative links resolved; no tracked secret .env files.")
PY
```

Validate workflow YAML with an available YAML parser, or rely on GitHub Actions parsing. Do not claim a parser ran if its runtime is unavailable.

---

## 2. Presentation Frontend (`TR-002` / ADR-0009)

Prerequisite: Node.js 22. Run from `presentation/`:

```bash
npm ci
npm run check
npm audit --audit-level=high
```

`npm run check` executes ESLint, strict TypeScript, **10 Vitest files / 44 tests**, and a production build of **24 routes**. Run individual gates while developing:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run dev       # development server on 0.0.0.0:3000
npm run start     # optimized server; run npm run build first
```

The suite covers platform simulation/live behavior, DW evidence/OLAP, the unified deck/guided flow, and ASE requirement/model/behavior/security/EP-BVA behavior.

---

## 3. PostgreSQL & Spring Boot Backend (ADR-0001–0004 / 0011)

Prerequisites: Docker with Compose, Java 21 and Maven 3.9+. The repository uses system `mvn` in CI; **no `mvnw` wrapper is present**.

Start only PostgreSQL for native backend development:

```bash
docker compose -f infrastructure/docker-compose.yml up -d postgres
```

Run the backend test suite with the same integration-switch semantics as CI (replace the passwords with local-only values):

```bash
cd backend
RUN_POSTGRES_INTEGRATION_TESTS=true \
TEST_DATABASE_URL=jdbc:postgresql://localhost:5432/smart_energy_platform \
TEST_DATABASE_USERNAME=postgres \
TEST_DATABASE_PASSWORD='YOUR_LOCAL_POSTGRES_PASSWORD' \
TEST_ADMIN_PASSWORD='YOUR_LOCAL_ADMIN_PASSWORD' \
TEST_SITE_USER_PASSWORD='YOUR_LOCAL_SITE_USER_PASSWORD' \
mvn -B test
```

Start the application in another shell with an explicit datasource and demo-user configuration:

```bash
cd backend
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/smart_energy_platform \
SPRING_DATASOURCE_USERNAME=postgres \
SPRING_DATASOURCE_PASSWORD='YOUR_LOCAL_POSTGRES_PASSWORD' \
FLYWAY_LOCATIONS=filesystem:../data-platform/database/migrations \
APP_SEED_DEMO_USERS=true \
APP_ADMIN_PASSWORD='YOUR_LOCAL_ADMIN_PASSWORD' \
APP_SITE_USER_PASSWORD='YOUR_LOCAL_SITE_USER_PASSWORD' \
mvn spring-boot:run
```

Flyway applies V001–V008. Demo users must never be enabled with weak or committed passwords in a public environment. The production image and its real HTTP/SSE smoke are built by `.github/workflows/platform-ci.yml`.

---

## 4. Python Producers, ETL & PostgreSQL Reconciliation (ADR-0005)

Prerequisite: Python 3.11+. These unit tests require only the standard library:

```bash
python3 data-platform/etl/tests/test_etl_transform.py
PYTHONPATH=tools/producers python3 -m unittest discover -s tools/producers -p 'test_*.py' -v
python3 data-platform/etl/tests/test_real_archive_transform.py
python3 tools/producers/real_data_producer.py --dry-run --interval 0
python3 data-platform/datasets/generate_dataset.py
python3 data-platform/etl/pipeline.py \
  --csv data-platform/datasets/generated/synthetic_energy_readings_10k.csv \
  --dry-run
```

For the real PostgreSQL double-load/reconciliation gate, install the locked PostgreSQL driver and use a disposable local database:

```bash
python3 -m pip install 'psycopg[binary]==3.2.3'
export POSTGRES_DSN='postgresql://postgres:YOUR_LOCAL_POSTGRES_PASSWORD@127.0.0.1:5432/smart_energy_platform'
export DW_SMOKE_BATCH_ID='ETL-LOCAL-10K-IDEMPOTENCY'
python3 tests/smoke/apply_postgres_migrations.py
python3 data-platform/etl/pipeline.py \
  --csv data-platform/datasets/generated/synthetic_energy_readings_10k.csv \
  --batch-id "$DW_SMOKE_BATCH_ID"
python3 data-platform/etl/pipeline.py \
  --csv data-platform/datasets/generated/synthetic_energy_readings_10k.csv \
  --batch-id "$DW_SMOKE_BATCH_ID"
python3 tests/smoke/dw_postgres_smoke.py
```

`apply_postgres_migrations.py` is an isolated smoke helper; Flyway remains the application migration mechanism. The second identical ETL invocation is intentional and verifies replay/idempotency.

---

## 5. Measured Archive HTTP → SSE → Double ETL

With Spring running and explicit local admin credentials:

```bash
export SMART_ENERGY_BASE_URL='http://127.0.0.1:8080'
export SMART_ENERGY_USERNAME='admin'
export SMART_ENERGY_PASSWORD='YOUR_LOCAL_ADMIN_PASSWORD'
python3 tools/producers/real_data_producer.py \
  --verify-replay \
  --audit-json /tmp/smart-energy-real-replay.json
```

For the small CI-style bounded replay, add `--max-events 4 --interval 0`. The full local replay accepts 3,456 historical events across 26 measured-source meters; three exact retries are ignored. This is not a live physical-device connection.

Export and replay the real warehouse lineage using the CI command sequence in `.github/workflows/platform-ci.yml`:

```bash
python3 data-platform/etl/export_operational_readings.py \
  --source uci-sceaux-json --source london-lcl-csv --source ausgrid-nsw-json \
  --output /tmp/smart-energy-real-readings.csv
export REAL_DW_BATCH_ID='ETL-LOCAL-REAL-ARCHIVE'
python3 data-platform/etl/pipeline.py --csv /tmp/smart-energy-real-readings.csv --batch-id "$REAL_DW_BATCH_ID"
python3 data-platform/etl/pipeline.py --csv /tmp/smart-energy-real-readings.csv --batch-id "$REAL_DW_BATCH_ID"
python3 tests/smoke/real_archive_dw_smoke.py
```

The smoke script expects the bounded CI event count by default; for a different replay size, set its documented `EXPECTED_REAL_EVENTS` environment variable explicitly rather than editing expected evidence.

---

## 6. GitHub Actions Evidence

```bash
gh run list --workflow platform-ci.yml --limit 5
gh run watch RUN_ID --exit-status
gh run view RUN_ID --log
```

The pre-ASE baseline run `47399848291` passed all four jobs. Always use the run attached to the current commit for current-revision claims. Local frontend checks and historical CI are not substitutes for a new remote run after pushing changes.
