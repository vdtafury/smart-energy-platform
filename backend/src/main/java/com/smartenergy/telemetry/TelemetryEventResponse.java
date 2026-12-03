package com.smartenergy.telemetry;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;

public record TelemetryEventResponse(
        Long eventId,
        String sourceEventId,
        String sourceId,
        Long readingId,
        Long meterId,
        Long siteId,
        Long equipmentId,
        Instant readingTimestampUtc,
        BigDecimal voltageV,
        BigDecimal currentA,
        BigDecimal powerW,
        BigDecimal energyKwh,
        TelemetryEventStatus status,
        String rejectionReason,
        List<String> triggeredAlertCodes,
        Instant receivedAtUtc
) {
    public static TelemetryEventResponse from(TelemetryEvent event) {
        String codes = event.getTriggeredAlertCodes();
        List<String> alertCodes = codes == null || codes.isBlank()
                ? List.of()
                : Arrays.stream(codes.split(",")).filter(code -> !code.isBlank()).toList();
        return new TelemetryEventResponse(
                event.getId(), event.getSourceEventId(), event.getSourceId(), event.getReadingId(),
                event.getMeterId(), event.getSiteId(), event.getEquipmentId(), event.getReadingTimestampUtc(),
                event.getVoltageV(), event.getCurrentA(), event.getPowerW(), event.getEnergyKwh(),
                event.getStatus(), event.getRejectionReason(), alertCodes, event.getReceivedAtUtc());
    }
}
