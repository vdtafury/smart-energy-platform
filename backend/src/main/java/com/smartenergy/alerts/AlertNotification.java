package com.smartenergy.alerts;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "alert_notifications", schema = "op")
public class AlertNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notification_id")
    private Long id;

    @Column(name = "alert_id", nullable = false)
    private Long alertId;

    @Column(nullable = false, length = 30)
    private String channel;

    @Column(nullable = false, length = 150)
    private String recipient;

    @Column(name = "delivery_status", nullable = false, length = 20)
    private String deliveryStatus;

    @Column(name = "correlation_id", nullable = false, length = 64)
    private String correlationId;

    @Column(name = "error_message", length = 500)
    private String errorMessage;

    @Column(name = "attempted_at_utc", nullable = false, updatable = false)
    private Instant attemptedAtUtc = Instant.now();

    public AlertNotification() {}

    public AlertNotification(Long alertId, String channel, String recipient,
                             String deliveryStatus, String correlationId, String errorMessage) {
        this.alertId = alertId;
        this.channel = channel;
        this.recipient = recipient;
        this.deliveryStatus = deliveryStatus;
        this.correlationId = correlationId;
        this.errorMessage = errorMessage;
    }

    public Long getId() { return id; }
    public Long getAlertId() { return alertId; }
    public String getDeliveryStatus() { return deliveryStatus; }
    public String getCorrelationId() { return correlationId; }
}
