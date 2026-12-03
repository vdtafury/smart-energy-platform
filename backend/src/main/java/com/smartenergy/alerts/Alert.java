package com.smartenergy.alerts;

import com.smartenergy.shared.DomainExceptions;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "alerts", schema = "op")
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "alert_id")
    private Long id;

    @Column(name = "alert_code", nullable = false, unique = true, length = 64)
    private String alertCode;

    @Column(name = "rule_code", nullable = false, length = 64)
    private String ruleCode;

    @Column(nullable = false, length = 20)
    private String severity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AlertStatus status;

    @Column(name = "site_id", nullable = false)
    private Long siteId;

    @Column(name = "equipment_id", nullable = false)
    private Long equipmentId;

    @Column(name = "meter_id", nullable = false)
    private Long meterId;

    @Column(name = "trigger_reading_id")
    private Long triggerReadingId;

    @Column(name = "measured_value_kwh", nullable = false, precision = 18, scale = 4)
    private BigDecimal measuredValueKwh;

    @Column(name = "threshold_value_kwh", nullable = false, precision = 18, scale = 4)
    private BigDecimal thresholdValueKwh;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(name = "created_at_utc", nullable = false, updatable = false)
    private Instant createdAtUtc = Instant.now();

    @Column(name = "acknowledged_at_utc")
    private Instant acknowledgedAtUtc;

    @Column(name = "acknowledged_by", length = 100)
    private String acknowledgedBy;

    @Column(name = "resolved_at_utc")
    private Instant resolvedAtUtc;

    @Column(name = "resolved_by", length = 100)
    private String resolvedBy;

    @Column(name = "resolution_note", length = 500)
    private String resolutionNote;

    @Column(name = "updated_at_utc", nullable = false)
    private Instant updatedAtUtc = Instant.now();

    public Alert() {}

    public Alert(String alertCode, String ruleCode, String severity, Long siteId, Long equipmentId,
                 Long meterId, Long triggerReadingId, BigDecimal measuredValueKwh,
                 BigDecimal thresholdValueKwh, String message) {
        this.alertCode = alertCode;
        this.ruleCode = ruleCode;
        this.severity = severity;
        this.status = AlertStatus.OPEN;
        this.siteId = siteId;
        this.equipmentId = equipmentId;
        this.meterId = meterId;
        this.triggerReadingId = triggerReadingId;
        this.measuredValueKwh = measuredValueKwh;
        this.thresholdValueKwh = thresholdValueKwh;
        this.message = message;
    }

    public void acknowledge(String actor, Instant now) {
        if (!status.canTransitionTo(AlertStatus.ACKNOWLEDGED)) {
            throw new DomainExceptions.InvalidStateTransitionException(
                    "Cannot transition alert " + alertCode + " from " + status + " to ACKNOWLEDGED");
        }
        this.status = AlertStatus.ACKNOWLEDGED;
        this.acknowledgedBy = actor;
        this.acknowledgedAtUtc = now;
        this.updatedAtUtc = now;
    }

    public void resolve(String actor, String note, Instant now) {
        if (!status.canTransitionTo(AlertStatus.RESOLVED)) {
            throw new DomainExceptions.InvalidStateTransitionException(
                    "Cannot transition alert " + alertCode + " from " + status + " to RESOLVED");
        }
        if (this.acknowledgedAtUtc == null) {
            this.acknowledgedAtUtc = now;
            this.acknowledgedBy = actor;
        }
        this.status = AlertStatus.RESOLVED;
        this.resolvedBy = actor;
        this.resolvedAtUtc = now;
        this.resolutionNote = note;
        this.updatedAtUtc = now;
    }

    public Long getId() { return id; }
    public String getAlertCode() { return alertCode; }
    public String getRuleCode() { return ruleCode; }
    public String getSeverity() { return severity; }
    public AlertStatus getStatus() { return status; }
    public Long getSiteId() { return siteId; }
    public Long getEquipmentId() { return equipmentId; }
    public Long getMeterId() { return meterId; }
    public Long getTriggerReadingId() { return triggerReadingId; }
    public BigDecimal getMeasuredValueKwh() { return measuredValueKwh; }
    public BigDecimal getThresholdValueKwh() { return thresholdValueKwh; }
    public String getMessage() { return message; }
    public Instant getCreatedAtUtc() { return createdAtUtc; }
    public Instant getAcknowledgedAtUtc() { return acknowledgedAtUtc; }
    public String getAcknowledgedBy() { return acknowledgedBy; }
    public Instant getResolvedAtUtc() { return resolvedAtUtc; }
    public String getResolvedBy() { return resolvedBy; }
    public String getResolutionNote() { return resolutionNote; }
}
