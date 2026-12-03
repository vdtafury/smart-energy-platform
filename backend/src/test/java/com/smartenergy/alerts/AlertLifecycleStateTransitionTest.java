package com.smartenergy.alerts;

import com.smartenergy.shared.DomainExceptions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Curriculum-Aligned State Transition Testing (Lectures 5-6 System Testing; FR-005).
 */
class AlertLifecycleStateTransitionTest {

    private static Alert openAlert() {
        return new Alert("ALT-TEST0001", "THRESHOLD_BREACH", "HIGH",
                1L, 1L, 101L, 99L, new BigDecimal("21.5000"), new BigDecimal("18.0000"), "High peak load");
    }

    @Test
    @DisplayName("Valid State Path: OPEN -> ACKNOWLEDGED -> RESOLVED")
    void shouldAllowValidLifecycleTransitions() {
        Alert alert = openAlert();
        assertThat(alert.getStatus()).isEqualTo(AlertStatus.OPEN);

        alert.acknowledge("cairo_operator", Instant.parse("2026-12-01T14:20:00Z"));
        assertThat(alert.getStatus()).isEqualTo(AlertStatus.ACKNOWLEDGED);
        assertThat(alert.getAcknowledgedBy()).isEqualTo("cairo_operator");

        alert.resolve("cairo_operator", "Chiller setpoint adjusted", Instant.parse("2026-12-01T14:35:00Z"));
        assertThat(alert.getStatus()).isEqualTo(AlertStatus.RESOLVED);
        assertThat(alert.getResolutionNote()).isEqualTo("Chiller setpoint adjusted");
    }

    @Test
    @DisplayName("Illegal Transitions: RESOLVED is terminal; duplicate ACKNOWLEDGE rejected")
    void shouldRejectIllegalStateTransitions() {
        Alert alert = openAlert();
        alert.acknowledge("cairo_operator", Instant.now());

        assertThatThrownBy(() -> alert.acknowledge("cairo_operator", Instant.now()))
                .isInstanceOf(DomainExceptions.InvalidStateTransitionException.class);

        alert.resolve("cairo_operator", "Closed", Instant.now());

        assertThatThrownBy(() -> alert.acknowledge("admin", Instant.now()))
                .isInstanceOf(DomainExceptions.InvalidStateTransitionException.class);
        assertThatThrownBy(() -> alert.resolve("admin", "Double resolve", Instant.now()))
                .isInstanceOf(DomainExceptions.InvalidStateTransitionException.class);
    }
}
