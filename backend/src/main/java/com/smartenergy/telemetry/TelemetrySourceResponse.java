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
        String measurementOrigin,
        String provenanceUrl,
        String licenseName,
        String sourceTimezone,
        String archivePeriod,
        String derivationNote,
        boolean active
) {
    public static TelemetrySourceResponse from(TelemetrySource source) {
        return new TelemetrySourceResponse(
                source.getSourceId(), source.getSourceName(), source.getShortName(), source.getSourceMode(),
                source.getProtocol(), source.getSourceField(), source.getDescription(), source.getSiteId(),
                source.getMeasurementOrigin(), source.getProvenanceUrl(), source.getLicenseName(),
                source.getSourceTimezone(), source.getArchivePeriod(), source.getDerivationNote(), source.isActive());
    }
}
