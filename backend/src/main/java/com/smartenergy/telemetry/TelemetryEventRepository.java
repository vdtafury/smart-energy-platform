package com.smartenergy.telemetry;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface TelemetryEventRepository extends JpaRepository<TelemetryEvent, Long> {
    List<TelemetryEvent> findTop80ByOrderByEventIdDesc();
    List<TelemetryEvent> findTop80BySiteIdInOrderByEventIdDesc(Collection<Long> siteIds);
}
