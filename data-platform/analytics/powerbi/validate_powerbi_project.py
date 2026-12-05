#!/usr/bin/env python3
"""Validate the Smart Energy PBIP source contract without Power BI Desktop.

This is a static structural check, not a substitute for a Desktop refresh/render.
It uses only the Python standard library and is safe to run in CI.
"""
from __future__ import annotations

import json
import re
import uuid
from pathlib import Path
from typing import Iterator

ROOT = Path(__file__).resolve().parent
REPORT = ROOT / "SmartEnergy.Report"
MODEL = ROOT / "SmartEnergy.SemanticModel"
EXPECTED_RELATIONSHIPS = {
    (f"fact_energy_consumption.{key}", f"{dimension}.{key}")
    for dimension, key in [
        ("dim_date", "date_key"), ("dim_time", "time_key"),
        ("dim_site", "site_key"), ("dim_equipment", "equipment_key"),
        ("dim_meter", "meter_key"), ("dim_tariff", "tariff_key"),
    ]
}
REQUIRED_MEASURES = {
    "Total Energy (kWh)", "Total Cost (EGP)", "Peak Demand (kW)",
    "Peak Tariff Energy Share", "Peak Tariff Cost Share", "Valid Fact Rows",
    "Source Rows", "Quarantined Rows", "Count Difference", "kWh Difference",
    "Quality Pass Rate", "Reconciliation Status",
}
CORE_DAX = {
    "Total Energy (kWh)": "SUM('fact_energy_consumption'[energy_consumed_kwh])",
    "Total Cost (EGP)": "SUM('fact_energy_consumption'[cost_amount_egp])",
    "Peak Demand (kW)": "MAX('fact_energy_consumption'[power_w])/1000",
    "Peak Tariff Energy Share": "DIVIDE([PeakEnergy(kWh)],[TotalEnergy(kWh)],0)",
    "Peak Tariff Cost Share": "DIVIDE([PeakCost(EGP)],[TotalCost(EGP)],0)",
    "Quality Pass Rate": "DIVIDE([ValidFactRows],[SourceRows],0)",
}


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def normalized(value: str) -> str:
    return re.sub(r"\s+", "", value)


def field_references(value) -> Iterator[tuple[str, str, str]]:
    """Yield every simple Column/Measure reference in a visual definition."""
    if isinstance(value, dict):
        for key, child in value.items():
            if key in {"Column", "Measure"} and isinstance(child, dict):
                try:
                    entity = child["Expression"]["SourceRef"]["Entity"]
                    prop = child["Property"]
                except (KeyError, TypeError):
                    pass
                else:
                    yield key, entity, prop
            yield from field_references(child)
    elif isinstance(value, list):
        for child in value:
            yield from field_references(child)


def parse_model_fields():
    columns: dict[str, set[str]] = {}
    measures: dict[str, set[str]] = {}
    measure_expressions: dict[str, str] = {}
    for path in sorted((MODEL / "definition" / "tables").glob("*.tmdl")):
        text = path.read_text(encoding="utf-8")
        table_match = re.search(r"(?m)^table (?:'([^']+)'|([^\s]+))", text)
        assert table_match, f"Missing table declaration: {path}"
        table = table_match.group(1) or table_match.group(2)
        assert table not in columns, f"Duplicate table {table}"
        columns[table] = {
            match.group(1) or match.group(2).strip()
            for match in re.finditer(r"(?m)^\tcolumn (?:'([^']+)'|([^\n=]+))", text)
        }
        measures[table] = set()
        for match in re.finditer(r"(?m)^\tmeasure '([^']+)' = (.+)$", text):
            name, expression = match.groups()
            measures[table].add(name)
            measure_expressions[name] = expression.strip()
    return columns, measures, measure_expressions


def main() -> None:
    json_files = [
        path for path in ROOT.rglob("*")
        if path.is_file() and path.suffix in {".json", ".pbip", ".pbir", ".pbism", ".platform"}
    ]
    documents = {path: load_json(path) for path in json_files}

    shortcut = load_json(ROOT / "SmartEnergy.pbip")
    assert shortcut["version"] == "1.0"
    report_path = shortcut["artifacts"][0]["report"]["path"]
    assert report_path == "SmartEnergy.Report" and (ROOT / report_path).is_dir()
    report_reference = load_json(REPORT / "definition.pbir")["datasetReference"]["byPath"]["path"]
    assert (REPORT / report_reference).resolve() == MODEL.resolve()
    assert load_json(MODEL / "definition.pbism")["version"] == "4.2"

    table_files = sorted((MODEL / "definition" / "tables").glob("*.tmdl"))
    assert len(table_files) == 10, f"Expected 10 model tables, found {len(table_files)}"
    columns, measures, measure_expressions = parse_model_fields()
    all_measures = set().union(*measures.values())
    assert REQUIRED_MEASURES <= all_measures, REQUIRED_MEASURES - all_measures
    assert len(all_measures) == 19, f"Expected 19 measures, found {len(all_measures)}"
    date_model = (MODEL / "definition" / "tables" / "dim_date.tmdl").read_text(encoding="utf-8")
    assert "hierarchy 'Date Drilldown'" in date_model
    for level, column in [("Year", "year_num"), ("Quarter", "quarter_num"), ("Month", "month_name"), ("Day", "full_date")]:
        assert re.search(rf"level {level}\s*\n\s*lineageTag: [0-9a-f-]+\s*\n\s*column: {column}", date_model), level
    for path in MODEL.rglob("*.tmdl"):
        for tag in re.findall(r"lineageTag:\s*([^\s]+)", path.read_text(encoding="utf-8")):
            uuid.UUID(tag)
    for name, expected in CORE_DAX.items():
        assert normalized(measure_expressions[name]) == normalized(expected), (name, measure_expressions[name])

    relationship_text = (MODEL / "definition" / "relationships.tmdl").read_text(encoding="utf-8")
    relationships = set(re.findall(r"fromColumn:\s*([^\s]+)\s*\n\s*toColumn:\s*([^\s]+)", relationship_text))
    assert relationships == EXPECTED_RELATIONSHIPS, relationships ^ EXPECTED_RELATIONSHIPS
    assert relationship_text.count("crossFilteringBehavior: oneDirection") == 6
    assert relationship_text.count("fromCardinality: many") == 6
    assert relationship_text.count("toCardinality: one") == 6

    for table in set(columns) - {"Measures"}:
        text = (MODEL / "definition" / "tables" / f"{table}.tmdl").read_text(encoding="utf-8")
        assert "PostgreSQL.Database(PgServer, PgDatabase)" in text, table
        assert 'Schema="dw"' in text, table
        assert "op." not in text, table
        if table in {"fact_energy_consumption", "reconciliation_runs", "quarantine"}:
            assert "each [batch_id] = DwBatchId" in text, table
    expressions = (MODEL / "definition" / "expressions.tmdl").read_text(encoding="utf-8")
    for parameter in ["PgServer", "PgDatabase", "DwBatchId"]:
        assert f"expression {parameter}" in expressions
        assert expressions.count("IsParameterQuery=true") >= 3
    for path in [MODEL / "definition" / "expressions.tmdl", *table_files]:
        text = path.read_text(encoding="utf-8")
        assert not re.search(r"(?i)(password|pwd|user\s+id)\s*=", text), f"Possible embedded credential: {path}"

    pages_document = load_json(REPORT / "definition" / "pages" / "pages.json")
    page_order = pages_document["pageOrder"]
    assert len(page_order) == 2 and pages_document["activePageName"] == page_order[0]
    visual_paths = sorted(REPORT.glob("definition/pages/*/visuals/*/visual.json"))
    assert len(visual_paths) == 31, f"Expected 31 visuals, found {len(visual_paths)}"
    visual_types = set()
    visual_names = set()
    for path in visual_paths:
        visual = load_json(path)
        assert visual["name"] not in visual_names, visual["name"]
        visual_names.add(visual["name"])
        position = visual["position"]
        assert position["x"] >= 0 and position["y"] >= 0, path
        assert position["x"] + position["width"] <= 1280, path
        assert position["y"] + position["height"] <= 720, path
        body = visual["visual"]
        visual_types.add(body["visualType"])
        references = list(field_references(body))
        for kind, entity, prop in references:
            assert entity in columns, f"Unknown entity {entity} in {path}"
            valid_fields = measures[entity] if kind == "Measure" else columns[entity]
            assert prop in valid_fields, f"Unresolved {kind} {entity}[{prop}] in {path}"
        if body["visualType"] == "barChart" and any(kind == "Column" and entity == "dim_site" and prop == "site_name" for kind, entity, prop in references):
            site_measures = {prop for kind, entity, prop in references if kind == "Measure"}
            assert {"Total Energy (kWh)", "Total Cost (EGP)"} <= site_measures, path
        if body["visualType"] == "barChart" and any(kind == "Column" and entity == "dim_equipment" and prop == "equipment_name" for kind, entity, prop in references):
            equipment_measures = {prop for kind, entity, prop in references if kind == "Measure"}
            assert {"Total Energy (kWh)", "Total Cost (EGP)"} <= equipment_measures, path
    assert {"cardVisual", "slicer", "barChart", "lineChart", "matrix", "tableEx", "textbox"} <= visual_types

    report_definition = load_json(REPORT / "definition" / "report.json")
    theme = report_definition["themeCollection"]["baseTheme"]
    theme_path = REPORT / "StaticResources" / "SharedResources" / "BaseThemes" / f"{theme['name']}.json"
    assert theme_path.is_file() and load_json(theme_path)["name"] == theme["name"]
    custom_theme = report_definition["themeCollection"]["customTheme"]
    custom_theme_path = REPORT / "StaticResources" / "RegisteredResources" / f"{custom_theme['name']}.json"
    assert custom_theme_path.is_file() and load_json(custom_theme_path)["name"] == "Smart Energy Editorial"
    assert any(item["type"] == "CustomTheme" and item["path"] == custom_theme["name"]
               for package in report_definition["resourcePackages"] for item in package["items"])
    assert load_json(ROOT / "SmartEnergyTheme.json")["name"] == "Smart Energy Editorial"

    print(json.dumps({
        "status": "PASS_STATIC_PBIP_CONTRACT",
        "jsonDocumentsParsed": len(documents),
        "modelTables": len(table_files),
        "starRelationships": len(relationships),
        "daxMeasures": len(all_measures),
        "reportPages": len(page_order),
        "visuals": len(visual_paths),
        "visualTypes": sorted(visual_types),
        "securityBoundary": "dw.* only; parameterized PostgreSQL; no embedded credentials",
        "evidenceBoundary": "Static PBIP structure only; Desktop refresh/render and Service publication were not executed",
    }, indent=2))


if __name__ == "__main__":
    main()
