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
    public boolean isActive() { return active; }
}
