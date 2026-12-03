package com.smartenergy.alerts;

import com.smartenergy.rules.ConsumptionRule;
import com.smartenergy.shared.CorrelationIdFilter;
import com.smartenergy.shared.DomainExceptions;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

/**
 * Transactional, DB-Persisted Alert Lifecycle Service (FR-005, FR-009).
 * Fixes legacy defect: persists Alert durably in op.alerts BEFORE dispatching simulated notification.
 */
@Service
public class AlertLifecycleService {

    private static final Logger log = LoggerFactory.getLogger(AlertLifecycleService.class);

    private final AlertRepository alertRepository;
    private final AlertNotificationRepository notificationRepository;
    private final NotificationSender notificationSender;

    public AlertLifecycleService(
            AlertRepository alertRepository,
            AlertNotificationRepository notificationRepository,
            NotificationSender notificationSender) {
        this.alertRepository = alertRepository;
        this.notificationRepository = notificationRepository;
        this.notificationSender = notificationSender;
    }

    @Transactional
    public Alert createAlert(
            ConsumptionRule.EnergyReadingContext reading,
            ConsumptionRule.RuleEvaluationResult evaluation) {
        String alertCode = "ALT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Alert saved = alertRepository.save(new Alert(
                alertCode,
                evaluation.ruleCode(),
                evaluation.severity(),
                reading.siteId(),
                reading.equipmentId(),
                reading.meterId(),
                reading.readingId(),
                evaluation.measuredValueKwh(),
                evaluation.thresholdValueKwh(),
                evaluation.message()
        ));

        String corr = MDC.get(CorrelationIdFilter.MDC_KEY);
        String correlationId = corr != null ? corr : "corr-internal";
        NotificationSender.NotificationReceipt receipt = notificationSender.send(saved, correlationId);

        notificationRepository.save(new AlertNotification(
                saved.getId(), receipt.channel(), receipt.recipient(),
                receipt.deliveryStatus(), receipt.correlationId(), receipt.errorMessage()
        ));

        log.info("event=alert_created alertId={} alertCode={} ruleCode={} severity={} siteId={}",
                saved.getId(), saved.getAlertCode(), saved.getRuleCode(), saved.getSeverity(), saved.getSiteId());
        return saved;
    }

    @Transactional
    public Alert acknowledge(Long alertId, String actor) {
        Alert alert = getRequired(alertId);
        alert.acknowledge(actor, Instant.now());
        Alert updated = alertRepository.save(alert);
        log.info("event=alert_acknowledged alertId={} alertCode={} actor={}", alertId, updated.getAlertCode(), actor);
        return updated;
    }

    @Transactional
    public Alert resolve(Long alertId, String actor, String resolutionNote) {
        Alert alert = getRequired(alertId);
        alert.resolve(actor, resolutionNote, Instant.now());
        Alert updated = alertRepository.save(alert);
        log.info("event=alert_resolved alertId={} alertCode={} actor={}", alertId, updated.getAlertCode(), actor);
        return updated;
    }

    @Transactional(readOnly = true)
    public Alert getRequired(Long alertId) {
        return alertRepository.findById(alertId)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Alert not found: " + alertId));
    }
}
