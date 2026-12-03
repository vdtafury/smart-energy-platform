package com.smartenergy.alerts;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Adapter Pattern for Notification Delivery (ASE Module 5; FR-009).
 * MVP uses MockNotificationAdapter (explicitly SIMULATED — never sends external email/SMS).
 */
public interface NotificationSender {

    NotificationReceipt send(Alert alert, String correlationId);

    record NotificationReceipt(String channel, String recipient, String deliveryStatus, String correlationId, String errorMessage) {}

    @Component
    class MockNotificationAdapter implements NotificationSender {
        private static final Logger log = LoggerFactory.getLogger(MockNotificationAdapter.class);

        @Override
        public NotificationReceipt send(Alert alert, String correlationId) {
            String recipient = "ops-site-" + alert.getSiteId() + "@smartenergy.local";
            log.info("event=mock_notification_dispatched status=SIMULATED alertCode={} siteId={} severity={} recipient={} correlationId={}",
                    alert.getAlertCode(), alert.getSiteId(), alert.getSeverity(), recipient, correlationId);
            return new NotificationReceipt("MOCK_LOG", recipient, "SIMULATED", correlationId, null);
        }
    }
}
