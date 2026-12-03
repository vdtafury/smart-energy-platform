#!/usr/bin/env python3
"""Real HTTP/SSE smoke test for a running Spring Boot + PostgreSQL backend.

Uses only Python's standard library. Credentials are supplied through the
environment and are never written to disk or printed.
"""

from __future__ import annotations

import base64
import http.client
import json
import os
import queue
import threading
import time
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse

API_BASE = os.environ.get("API_BASE_URL", "http://127.0.0.1:8080").rstrip("/")
USERNAME = os.environ.get("SMOKE_ADMIN_USERNAME", "admin")
PASSWORD = os.environ["SMOKE_ADMIN_PASSWORD"]
AUTH = "Basic " + base64.b64encode(f"{USERNAME}:{PASSWORD}".encode()).decode()


def request(path: str, payload: dict | None = None) -> tuple[int, dict]:
    body = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(
        API_BASE + path,
        data=body,
        headers={"Authorization": AUTH, "Content-Type": "application/json"},
        method="POST" if body is not None else "GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            content = response.read()
            return response.status, json.loads(content) if content else {}
    except urllib.error.HTTPError as error:
        content = error.read()
        return error.code, json.loads(content) if content else {}


def sse_listener(events: queue.Queue[dict], errors: queue.Queue[Exception]) -> None:
    parsed = urlparse(API_BASE)
    connection_class = http.client.HTTPSConnection if parsed.scheme == "https" else http.client.HTTPConnection
    connection = connection_class(parsed.hostname, parsed.port, timeout=30)
    try:
        connection.request(
            "GET",
            (parsed.path or "") + "/api/v1/sources/events/stream",
            headers={"Authorization": AUTH, "Accept": "text/event-stream"},
        )
        response = connection.getresponse()
        if response.status != 200:
            raise AssertionError(f"SSE returned HTTP {response.status}")
        event_name = None
        data_lines: list[str] = []
        while True:
            line = response.readline().decode().rstrip("\r\n")
            if not line:
                if event_name == "telemetry" and data_lines:
                    events.put(json.loads("\n".join(data_lines)))
                event_name, data_lines = None, []
                continue
            if line.startswith("event:"):
                event_name = line.removeprefix("event:").strip()
            elif line.startswith("data:"):
                data_lines.append(line.removeprefix("data:").strip())
    except Exception as error:  # listener reports failures to the main thread
        errors.put(error)
    finally:
        connection.close()


def main() -> None:
    events: queue.Queue[dict] = queue.Queue()
    errors: queue.Queue[Exception] = queue.Queue()
    listener = threading.Thread(target=sse_listener, args=(events, errors), daemon=True)
    listener.start()
    time.sleep(1)

    event_id = "SSE-SMOKE-" + uuid.uuid4().hex[:12]
    timestamp = (datetime.now(timezone.utc) + timedelta(minutes=1)).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    payload = {
        "event_id": event_id,
        "meter_id": 101,
        "timestamp": timestamp,
        "energy_kwh": 20.5,
        "power_w": 82000,
        "voltage": 400,
        "current": 205,
    }
    status, accepted = request("/api/v1/sources/cairo-https/events", payload)
    assert status == 201, (status, accepted)
    assert accepted["status"] == "ACCEPTED", accepted
    assert accepted["triggeredAlertCodes"], accepted

    deadline = time.monotonic() + 15
    while time.monotonic() < deadline:
        if not errors.empty():
            raise errors.get()
        try:
            event = events.get(timeout=1)
        except queue.Empty:
            continue
        if event.get("sourceEventId") == event_id:
            assert event["status"] == "ACCEPTED", event
            assert event["readingId"] == accepted["readingId"], event
            break
    else:
        raise AssertionError("Accepted event was not received over the real SSE connection")

    status, duplicate = request("/api/v1/sources/cairo-https/events", payload)
    assert status == 200 and duplicate["status"] == "DUPLICATE_IGNORED", (status, duplicate)
    assert duplicate["readingId"] == accepted["readingId"]

    status, workspace = request("/api/v1/workspace")
    assert status == 200, (status, workspace)
    assert workspace["user"]["role"] == "ADMIN"
    assert any(event["sourceEventId"] == event_id for event in workspace["events"])
    assert any(alert["alertCode"] == accepted["triggeredAlertCodes"][0] for alert in workspace["alerts"])
    print("PASS: real HTTP ingestion → PostgreSQL → alert → post-commit SSE → workspace reload")


if __name__ == "__main__":
    main()
