#!/usr/bin/env python3
"""Apply the repository's SQL migrations to an isolated smoke-test database.

Flyway remains the application deployment mechanism and is verified separately
by the Spring CI job. This helper only prepares an empty PostgreSQL service for
the Python ETL integration gate without requiring a Java runtime in that job.
"""

from __future__ import annotations

import os
from pathlib import Path

import psycopg


ROOT = Path(__file__).resolve().parents[2]


def main() -> None:
    dsn = os.environ["POSTGRES_DSN"]
    migrations = sorted((ROOT / "data-platform" / "database" / "migrations").glob("V*.sql"))
    if not migrations:
        raise RuntimeError("No migrations found")
    with psycopg.connect(dsn) as conn:
        for migration in migrations:
            with conn.transaction():
                conn.execute(migration.read_text(encoding="utf-8"))
            print(f"Applied {migration.name}")


if __name__ == "__main__":
    main()
