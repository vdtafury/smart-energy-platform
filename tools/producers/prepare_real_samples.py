#!/usr/bin/env python3
"""Download, verify and deterministically subset the three public data sources.

The repository includes only the resulting small raw-layout samples. Large source
archives are downloaded outside Git. No network is needed to replay or test them.
"""
from __future__ import annotations

import argparse
import csv
import gzip
import hashlib
import shutil
import subprocess
import sys
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

FIXTURES = Path(__file__).resolve().parent / "fixtures" / "real"
SOURCES = {
    "uci.zip": {
        "url": "https://github.com/jbrownlee/Datasets/raw/refs/heads/master/household_power_consumption.zip",
        "api": "repos/jbrownlee/Datasets/contents/household_power_consumption.zip",
        "sha256": "9f84b46ade8a2d8e1286ec4b2b6c2987a45a755c59f263be3b3b3d10dfbda3ff",
    },
    "london.csv": {
        "url": "https://raw.githubusercontent.com/mpinto06/proyecto_gestion_datos/main/datos_smartcity/block_0.csv",
        "api": "repos/mpinto06/proyecto_gestion_datos/contents/datos_smartcity/block_0.csv",
        "sha256": "e4295c5d50cf1724b770a37fe732bead4f19b691eb16f35fc89e5a1c185a37cf",
    },
    "ausgrid.csv.gz": {
        "url": "https://raw.githubusercontent.com/lechi-lilov/rl-home-battery/main/data/processed/hourly.csv.gz",
        "api": "repos/lechi-lilov/rl-home-battery/contents/data/processed/hourly.csv.gz",
        "sha256": "4a507b4e1e07b01700f08c0e229e89e7d1dbb2e696d602f17601f6b6ae2fbc66",
    },
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def download(name: str, raw_dir: Path) -> None:
    source = SOURCES[name]
    target = raw_dir / name
    try:
        with urllib.request.urlopen(source["url"], timeout=120) as response, target.open("wb") as output:
            shutil.copyfileobj(response, output)
    except Exception as primary_error:
        if not shutil.which("gh"):
            raise RuntimeError(f"Download failed and gh fallback is unavailable: {primary_error}") from primary_error
        # Authenticated GitHub API fallback also works in restricted build sandboxes.
        with target.open("wb") as output:
            subprocess.run(["gh", "api", source["api"], "-H", "Accept: application/vnd.github.raw"],
                           check=True, stdout=output)
    actual = sha256(target)
    if actual != source["sha256"]:
        target.unlink(missing_ok=True)
        raise RuntimeError(f"Checksum mismatch for {name}: expected {source['sha256']}, got {actual}")
    print(f"Verified {name}: {actual}")


def prepare(raw_dir: Path, output: Path) -> None:
    output.mkdir(parents=True, exist_ok=True)
    for name in SOURCES:
        actual = sha256(raw_dir / name)
        if actual != SOURCES[name]["sha256"]:
            raise RuntimeError(f"Raw input checksum mismatch for {name}: {actual}")

    with zipfile.ZipFile(raw_dir / "uci.zip") as archive:
        lines = archive.read("household_power_consumption.txt").decode("utf-8").splitlines()
    (output / "sceaux-uci-minute-sample.txt").write_text("\n".join(lines[:601]) + "\n", encoding="utf-8")

    with (raw_dir / "london.csv").open(newline="", encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))
    household_ids = sorted({row["LCLid"] for row in rows})[:12]
    grouped = defaultdict(list)
    for row in rows:
        if row["LCLid"] not in household_ids:
            continue
        try:
            float(row["energy(kWh/hh)"])
        except (ValueError, TypeError):
            continue
        grouped[row["LCLid"]].append(row)
    selected = []
    for household in household_ids:
        selected.extend(sorted(grouped[household], key=lambda row: row["tstp"])[:48])
    with (output / "london-lcl-halfhour-sample.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=["LCLid", "tstp", "energy(kWh/hh)"], lineterminator="\n")
        writer.writeheader()
        writer.writerows(selected)

    with gzip.open(raw_dir / "ausgrid.csv.gz", "rt", newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))
    customers = sorted({int(row["customer"]) for row in rows})[:10]
    grouped = defaultdict(list)
    for row in rows:
        if int(row["customer"]) in customers:
            grouped[int(row["customer"])].append(row)
    selected = []
    for customer in customers:
        selected.extend(sorted(grouped[customer], key=lambda row: row["timestamp"])[:48])
    with (output / "nsw-ausgrid-hourly-sample.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=["timestamp", "customer", "load_kw", "pv_kw"], lineterminator="\n")
        writer.writeheader()
        writer.writerows(selected)

    if output.resolve() != FIXTURES.resolve():
        shutil.copy2(FIXTURES / "manifest.json", output / "manifest.json")
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from real_data_producer import verify_fixtures  # noqa: E402
    manifest = verify_fixtures(output)
    print(f"Prepared and verified {manifest['expected_adapted_events']['total']} adapted events in {output}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--raw-dir", type=Path, required=True, help="Large downloads stay here, outside Git")
    parser.add_argument("--output-dir", type=Path, default=FIXTURES)
    parser.add_argument("--download", action="store_true", help="Fetch missing raw files with checksum verification")
    args = parser.parse_args()
    if args.raw_dir.resolve() == args.output_dir.resolve():
        parser.error("Raw downloads and small output fixtures must be separate directories")
    args.raw_dir.mkdir(parents=True, exist_ok=True)
    for name in SOURCES:
        if args.download and not (args.raw_dir / name).exists():
            download(name, args.raw_dir)
    prepare(args.raw_dir, args.output_dir)


if __name__ == "__main__":
    main()
