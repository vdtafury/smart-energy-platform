package com.smartenergy.telemetry;

public record TelemetrySourceResponse(
        String sourceId,
        String sourceName,
        String shortName,
        String sourceMode,
        String protocol,
        String sourceField,
        String description,
        Long siteId,
        boolean active
) {
    public static TelemetrySourceResponse from(TelemetrySource source) {
        return new TelemetrySourceResponse(
                source.getSourceId(), source.getSourceName(), source.getShortName(), source.getSourceMode(),
                source.getProtocol(), source.getSourceField(), source.getDescription(), source.getSiteId(),
                source.isActive());
    }
}
