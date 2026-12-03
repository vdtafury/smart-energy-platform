package com.smartenergy.telemetry;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "telemetry_events", schema = "op")
public class TelemetryEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "event_id")
    private Long id;

    @Column(name = "source_event_id", nullable = false, length = 120)
    private String sourceEventId;

    @Column(name = "source_id", nullable = false, length = 40)
    private String sourceId;

    @Column(name = "reading_id")
    private Long readingId;

    @Column(name = "meter_id")
    private Long meterId;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "equipment_id")
    private Long equipmentId;

    @Column(name = "reading_timestamp_utc")
    private Instant readingTimestampUtc;

    @Column(name = "voltage_v", precision = 18, scale = 4)
    private BigDecimal voltageV;

    @Column(name = "current_a", precision = 18, scale = 4)
    private BigDecimal currentA;

    @Column(name = "power_w", precision = 18, scale = 4)
    private BigDecimal powerW;

    @Column(name = "energy_kwh", precision = 18, scale = 4)
    private BigDecimal energyKwh;

    @Enumerated(EnumType.STRING)
    @Column(name = "processing_status", nullable = false, length = 24)
    private TelemetryEventStatus status;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "triggered_alert_codes", length = 500)
    private String triggeredAlertCodes;

    @Column(name = "received_at_utc", nullable = false, updatable = false)
    private Instant receivedAtUtc = Instant.now();

    protected TelemetryEvent() {}

    public TelemetryEvent(
            NormalizedTelemetryCommand command,
            Long readingId,
            TelemetryEventStatus status,
            String rejectionReason,
            String triggeredAlertCodes) {
        this.sourceEventId = command.sourceEventId();
        this.sourceId = command.sourceId();
        this.readingId = readingId;
        this.meterId = command.meterId();
        this.siteId = command.siteId();
        this.equipmentId = command.equipmentId();
        this.readingTimestampUtc = command.readingTimestampUtc();
        this.voltageV = command.voltageV();
        this.currentA = command.currentA();
        this.powerW = command.powerW();
        this.energyKwh = command.energyKwh();
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.triggeredAlertCodes = triggeredAlertCodes;
    }

    public Long getId() { return id; }
    public String getSourceEventId() { return sourceEventId; }
    public String getSourceId() { return sourceId; }
    public Long getReadingId() { return readingId; }
    public Long getMeterId() { return meterId; }
    public Long getSiteId() { return siteId; }
    public Long getEquipmentId() { return equipmentId; }
    public Instant getReadingTimestampUtc() { return readingTimestampUtc; }
    public BigDecimal getVoltageV() { return voltageV; }
    public BigDecimal getCurrentA() { return currentA; }
    public BigDecimal getPowerW() { return powerW; }
    public BigDecimal getEnergyKwh() { return energyKwh; }
    public TelemetryEventStatus getStatus() { return status; }
    public String getRejectionReason() { return rejectionReason; }
    public String getTriggeredAlertCodes() { return triggeredAlertCodes; }
    public Instant getReceivedAtUtc() { return receivedAtUtc; }
}
