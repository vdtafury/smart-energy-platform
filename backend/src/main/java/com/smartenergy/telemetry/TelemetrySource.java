package com.smartenergy.telemetry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "telemetry_sources", schema = "op")
public class TelemetrySource {

    @Id
    @Column(name = "source_id", length = 40)
    private String sourceId;

    @Column(name = "source_name", nullable = false)
    private String sourceName;

    @Column(name = "short_name", nullable = false)
    private String shortName;

    @Column(name = "source_mode", nullable = false)
    private String sourceMode;

    @Column(nullable = false)
    private String protocol;

    @Column(name = "source_field", nullable = false)
    private String sourceField;

    @Column(nullable = false)
    private String description;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "measurement_origin", nullable = false, length = 24)
    private String measurementOrigin = "SYNTHETIC";

    @Column(name = "provenance_url", length = 500)
    private String provenanceUrl;

    @Column(name = "license_name", length = 80)
    private String licenseName;

    @Column(name = "source_timezone", nullable = false, length = 80)
    private String sourceTimezone = "UTC";

    @Column(name = "archive_period", length = 120)
    private String archivePeriod;

    @Column(name = "derivation_note", length = 500)
    private String derivationNote;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    public String getSourceId() { return sourceId; }
    public String getSourceName() { return sourceName; }
    public String getShortName() { return shortName; }
    public String getSourceMode() { return sourceMode; }
    public String getProtocol() { return protocol; }
    public String getSourceField() { return sourceField; }
    public String getDescription() { return description; }
    public Long getSiteId() { return siteId; }
    public String getMeasurementOrigin() { return measurementOrigin; }
    public String getProvenanceUrl() { return provenanceUrl; }
    public String getLicenseName() { return licenseName; }
    public String getSourceTimezone() { return sourceTimezone; }
    public String getArchivePeriod() { return archivePeriod; }
    public String getDerivationNote() { return derivationNote; }
    public boolean isActive() { return active; }
}
