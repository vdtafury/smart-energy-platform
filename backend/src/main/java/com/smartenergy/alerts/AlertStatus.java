package com.smartenergy.alerts;

/**
 * Finite State Machine for Operational Alerts (FR-005).
 * Allowed transitions: OPEN -> ACKNOWLEDGED, ACKNOWLEDGED -> RESOLVED, OPEN -> RESOLVED.
 * Terminal state: RESOLVED (no further transitions allowed).
 */
public enum AlertStatus {
    OPEN,
    ACKNOWLEDGED,
    RESOLVED;

    public boolean canTransitionTo(AlertStatus target) {
        if (target == null || target == this) {
            return false;
        }
        return switch (this) {
            case OPEN -> target == ACKNOWLEDGED || target == RESOLVED;
            case ACKNOWLEDGED -> target == RESOLVED;
            case RESOLVED -> false;
        };
    }
}
