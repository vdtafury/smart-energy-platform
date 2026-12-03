package com.smartenergy.telemetry;

import java.math.BigDecimal;
import java.time.Instant;

public record NormalizedTelemetryCommand(
        String sourceEventId,
        String sourceId,
        Long meterId,
        Long siteId,
        Long equipmentId,
        Instant readingTimestampUtc,
        BigDecimal voltageV,
        BigDecimal currentA,
        BigDecimal powerW,
        BigDecimal energyKwh
) {}
