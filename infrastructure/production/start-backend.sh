#!/bin/sh
set -eu

# Render supplies host/database/user/password separately. Build the JDBC URL
# without printing credentials or relying on a provider-specific URL format.
if [ -z "${SPRING_DATASOURCE_URL:-}" ]; then
  : "${DB_HOST:?Set DB_HOST or SPRING_DATASOURCE_URL}"
  : "${DB_NAME:?Set DB_NAME or SPRING_DATASOURCE_URL}"
  export SPRING_DATASOURCE_URL="jdbc:postgresql://${DB_HOST}:${DB_PORT:-5432}/${DB_NAME}${DB_JDBC_PARAMETERS:-}"
fi

: "${SPRING_DATASOURCE_USERNAME:?Set SPRING_DATASOURCE_USERNAME}"
: "${SPRING_DATASOURCE_PASSWORD:?Set SPRING_DATASOURCE_PASSWORD}"
export FLYWAY_LOCATIONS="${FLYWAY_LOCATIONS:-filesystem:/app/migrations}"
export SERVER_PORT="${SERVER_PORT:-${PORT:-8080}}"

exec java -XX:MaxRAMPercentage=75.0 -jar /app/app.jar
