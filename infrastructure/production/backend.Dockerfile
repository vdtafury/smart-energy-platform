# Repository-root production image: Spring Boot JAR + versioned Flyway migrations.
# Build: docker build -f infrastructure/production/backend.Dockerfile -t smart-energy-api .
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build/backend
COPY backend/pom.xml ./pom.xml
RUN mvn -B dependency:go-offline
COPY backend/src ./src
RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY --from=builder /build/backend/target/smart-energy-backend-1.0.0.jar /app/app.jar
COPY data-platform/database/migrations /app/migrations
COPY infrastructure/production/start-backend.sh /app/start-backend.sh
RUN chmod 0555 /app/start-backend.sh && chmod -R a=rX /app/migrations
ENV FLYWAY_LOCATIONS=filesystem:/app/migrations \
    SERVER_PORT=8080
USER appuser
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=45s --retries=5 \
  CMD wget -qO- "http://127.0.0.1:${SERVER_PORT}/actuator/health" >/dev/null 2>&1 || exit 1
ENTRYPOINT ["/app/start-backend.sh"]
