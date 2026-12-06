#!/usr/bin/env bash
# What still works on macOS for the Power BI deliverable.
#
# Runs the two machine checks that do not need Windows:
#   1. static PBIP contract   (stdlib only — every macOS python3 can run it)
#   2. PostgreSQL acceptance  (needs psycopg + a reachable database)
#
# It deliberately does not claim a Desktop render, a refresh, or a published
# report. Those are the steps in docs/delivery/08-POWERBI-ON-MAC.md.
#
#   ./tools/powerbi-mac-check.sh
#   POSTGRES_DSN=postgresql://postgres:postgres@127.0.0.1:5432/postgres ./tools/powerbi-mac-check.sh
set -u

cd "$(dirname "$0")/.." || exit 1
PY="${PYTHON:-python3}"
fail=0

echo "Power BI checks that run without Windows"
echo "----------------------------------------"

if ! command -v "$PY" >/dev/null 2>&1; then
  echo "  ✗ python3 not found. Install it (brew install python) and re-run."
  exit 1
fi

echo
echo "1) Static PBIP contract"
if "$PY" data-platform/analytics/powerbi/validate_powerbi_project.py > /tmp/pbip_check.json 2>&1; then
  "$PY" - <<'PY'
import json
try:
    d = json.load(open('/tmp/pbip_check.json'))
except Exception:
    print('  ✓ structure passes (details not parsed)')
else:
    print(f"  ✓ {d.get('daxMeasures','?')} measures · {d.get('reportPages','?')} pages · "
          f"{d.get('visuals','?')} visuals · types: {', '.join(d.get('visualTypes', []))}")
    print(f"    boundary: {d.get('evidenceBoundary','')}")
PY
else
  echo "  ✗ structure check failed:"
  sed 's/^/    /' /tmp/pbip_check.json | head -20
  fail=1
fi

echo
echo "2) PostgreSQL acceptance gate"
if [ -z "${POSTGRES_DSN:-}" ]; then
  echo "  – skipped (set POSTGRES_DSN to run it)"
else
  if ! "$PY" -c "import psycopg" >/dev/null 2>&1; then
    echo "  ✗ psycopg missing. Try:"
    echo "      python3 -m venv .venv && source .venv/bin/activate && pip install 'psycopg[binary]'"
    fail=1
  elif POSTGRES_DSN="$POSTGRES_DSN" "$PY" data-platform/analytics/powerbi_acceptance_smoke.py > /tmp/pbi_smoke.json 2>&1; then
    "$PY" - <<'PY'
import json
d = json.load(open('/tmp/pbi_smoke.json'))
print(f"  ✓ {d['status']} · batch {d['batchId']}")
print(f"    {d['sourceRows']} source = {d['validFactRows']} facts + {d['quarantineRows']} quarantined")
kwh = float(d['totalEnergyKwh']); egp = float(d['totalCostEgp']); kw = float(d['peakDemandKw'])
print(f"    {kwh:,.2f} kWh · {egp:,.2f} EGP · peak {kw:,.2f} kW")
print(f"    peak share {d['peakTariffEnergySharePct']}% energy / {d['peakTariffCostSharePct']}% cost")
PY
  else
    echo "  ✗ acceptance gate failed:"
    sed 's/^/    /' /tmp/pbi_smoke.json | tail -15
    fail=1
  fi
fi

echo
echo "----------------------------------------"
if [ "$fail" -eq 0 ]; then
  echo "Green here means: the project is intact and the numbers reproduce."
  echo "It does NOT mean Power BI Desktop opened, refreshed or published it."
  echo "Next step (one session, any Windows machine or VM):"
  echo "  docs/delivery/08-POWERBI-ON-MAC.md"
else
  echo "Something failed above — fix it before the demo."
fi
exit "$fail"
