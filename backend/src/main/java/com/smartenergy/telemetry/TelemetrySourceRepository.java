package com.smartenergy.telemetry;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TelemetrySourceRepository extends JpaRepository<TelemetrySource, String> {
}
