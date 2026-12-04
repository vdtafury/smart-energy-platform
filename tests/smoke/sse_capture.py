#!/usr/bin/env python3
"""Capture authenticated post-commit SSE until required source IDs are observed."""
from __future__ import annotations

import argparse
import base64
import json
import os
import socket
import urllib.request
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default=os.getenv("API_BASE_URL", "http://127.0.0.1:8080"))
    parser.add_argument("--username", default=os.getenv("SMART_ENERGY_USERNAME", "admin"))
    parser.add_argument("--password", default=os.getenv("SMART_ENERGY_PASSWORD", os.getenv("SMOKE_ADMIN_PASSWORD")))
    parser.add_argument("--require-source", action="append", required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--timeout", type=float, default=120)
    args = parser.parse_args()
    if not args.password:
        parser.error("Set SMART_ENERGY_PASSWORD or SMOKE_ADMIN_PASSWORD")
    auth = base64.b64encode(f"{args.username}:{args.password}".encode()).decode()
    request = urllib.request.Request(
        f"{args.base_url.rstrip('/')}/api/v1/sources/events/stream",
        headers={"Accept": "text/event-stream", "Authorization": f"Basic {auth}"},
    )
    required = set(args.require_source)
    observed = set()
    events = []
    try:
        with urllib.request.urlopen(request, timeout=args.timeout) as response:
            if response.status != 200:
                raise RuntimeError(f"SSE returned HTTP {response.status}")
            for raw in response:
                line = raw.decode("utf-8").strip()
                if not line.startswith("data:"):
                    continue
                event = json.loads(line[5:].strip())
                events.append(event)
                source = event.get("sourceId")
                if source:
                    observed.add(source)
                args.output.write_text(json.dumps({
                    "status": "PASS" if required <= observed else "WAITING",
                    "requiredSources": sorted(required),
                    "observedSources": sorted(observed),
                    "events": events,
                }, indent=2) + "\n", encoding="utf-8")
                if required <= observed:
                    print(json.dumps({"status": "PASS", "observedSources": sorted(observed), "events": len(events)}))
                    return
    except (socket.timeout, TimeoutError) as error:
        raise RuntimeError(f"Timed out waiting for SSE sources {sorted(required - observed)}") from error
    raise RuntimeError(f"SSE ended before required sources arrived: missing {sorted(required - observed)}")


if __name__ == "__main__":
    main()
