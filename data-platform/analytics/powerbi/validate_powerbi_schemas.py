#!/usr/bin/env python3
"""Validate PBIP JSON documents against Microsoft's published JSON Schemas.

Usage:
  python validate_powerbi_schemas.py --schema-root /path/to/microsoft-json-schemas

Clone https://github.com/microsoft/json-schemas separately; schemas are not
vendored into this repository. This is a document-schema gate, not a Desktop
open/refresh/render test. Requires jsonschema (tested with 4.25.1).
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from jsonschema import Draft7Validator
from referencing import Registry, Resource
from referencing.jsonschema import DRAFT7

SCHEMA_ORIGIN = "https://developer.microsoft.com/json-schemas/"
PBIP_SCHEMA = SCHEMA_ORIGIN + "fabric/pbip/pbipProperties/1.0.0/schema.json"
PLATFORM_SCHEMA = SCHEMA_ORIGIN + "fabric/gitIntegration/platformProperties/2.0.0/schema.json"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--schema-root", type=Path, required=True,
                        help="Checkout of microsoft/json-schemas")
    parser.add_argument("--project-root", type=Path, default=Path(__file__).resolve().parent,
                        help=argparse.SUPPRESS)
    args = parser.parse_args()
    schema_root = args.schema_root.resolve()
    project = args.project_root.resolve()
    if not schema_root.is_dir():
        raise SystemExit(f"Schema checkout does not exist: {schema_root}")

    store = {}
    for path in schema_root.rglob("*.json"):
        try:
            document = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        relative = path.relative_to(schema_root).as_posix()
        store[SCHEMA_ORIGIN + relative] = document
        if isinstance(document, dict) and "$id" in document:
            store[document["$id"]] = document

    documents = [
        (project / "SmartEnergy.pbip", PBIP_SCHEMA),
        (project / "SmartEnergy.Report/definition.pbir", None),
        (project / "SmartEnergy.SemanticModel/definition.pbism", None),
        (project / "SmartEnergy.Report/definition/report.json", None),
        (project / "SmartEnergy.Report/definition/version.json", None),
        (project / "SmartEnergy.Report/definition/pages/pages.json", None),
    ]
    documents += [(path, None) for path in sorted(project.glob("SmartEnergy.Report/definition/pages/*/page.json"))]
    documents += [(path, None) for path in sorted(project.glob("SmartEnergy.Report/definition/pages/*/visuals/*/visual.json"))]
    documents += [(project / "SmartEnergy.Report/.platform", PLATFORM_SCHEMA),
                  (project / "SmartEnergy.SemanticModel/.platform", PLATFORM_SCHEMA)]

    registry = Registry().with_resources(
        (uri, Resource(schema, DRAFT7)) for uri, schema in store.items()
    )
    failures = []
    for path, explicit_schema in documents:
        document = json.loads(path.read_text(encoding="utf-8"))
        schema_url = explicit_schema or document.get("$schema")
        schema = store.get(schema_url)
        if schema is None:
            failures.append((path, f"Schema not found in checkout: {schema_url}"))
            continue
        errors = sorted(Draft7Validator(schema, registry=registry).iter_errors(document),
                        key=lambda error: list(error.path))
        if errors:
            failures.extend((path, f"{list(error.path)}: {error.message}") for error in errors)
        else:
            print(f"PASS {path.relative_to(project)}")

    if failures:
        for path, message in failures:
            print(f"FAIL {path}: {message}")
        raise SystemExit(f"Official schema validation failed: {len(failures)} error(s)")
    print(json.dumps({
        "status": "PASS_OFFICIAL_JSON_SCHEMA",
        "documentsValidated": len(documents),
        "schemaOrigin": "microsoft/json-schemas",
        "evidenceBoundary": "JSON Schema only; Power BI Desktop open/refresh/render and Service publication were not executed",
    }, indent=2))


if __name__ == "__main__":
    main()
