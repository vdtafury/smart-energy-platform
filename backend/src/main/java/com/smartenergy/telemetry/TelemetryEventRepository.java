package com.smartenergy.telemetry;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface TelemetryEventRepository extends JpaRepository<TelemetryEvent, Long> {
    List<TelemetryEvent> findTop80ByOrderByIdDesc();
    List<TelemetryEvent> findTop80BySiteIdInOrderByIdDesc(Collection<Long> siteIds);
}
