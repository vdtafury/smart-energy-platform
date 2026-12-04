package com.smartenergy.rules;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Strategy Pattern Interface for extensible consumption evaluation (ASE Lecture 1 Polymorphism & Module 5 Strategy; FR-004, NFR-004).
 */
public interface ConsumptionRule {

    String ruleCode();

    RuleEvaluationResult evaluate(EnergyReadingContext currentReading, List<EnergyReadingContext> recentHistory);

    record EnergyReadingContext(
            Long readingId,
            Long siteId,
            Long equipmentId,
            Long meterId,
            Instant readingTimestampUtc,
            BigDecimal energyKwh,
            BigDecimal meterThresholdKwh,
            BigDecimal meterSustainedThresholdKwh
    ) {
        public EnergyReadingContext(Long readingId, Long siteId, Long equipmentId, Long meterId,
                                    Instant readingTimestampUtc, BigDecimal energyKwh) {
            this(readingId, siteId, equipmentId, meterId, readingTimestampUtc, energyKwh, null, null);
        }
    }

    record RuleEvaluationResult(
            boolean triggered,
            String ruleCode,
            String severity,
            BigDecimal measuredValueKwh,
            BigDecimal thresholdValueKwh,
            String message
    ) {
        public static RuleEvaluationResult notTriggered(String ruleCode, BigDecimal measured, BigDecimal threshold) {
            return new RuleEvaluationResult(false, ruleCode, "NONE", measured, threshold, "Within normal operating bounds.");
        }
    }
}
