package com.smartenergy.rules;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/**
 * Triggers CRITICAL alert when the SAME meter sustains consumption > thresholdKwh
 * across N consecutive chronologically ordered readings.
 * (Fixes legacy defect where mixed meters or null timestamps were silently merged.)
 */
@Component
public class SustainedHighConsumptionRule implements ConsumptionRule {

    public static final String CODE = "SUSTAINED_HIGH_CONSUMPTION";
    private final BigDecimal thresholdKwh;
    private final int requiredConsecutiveCount;

    public SustainedHighConsumptionRule(
            @Value("${app.rules.sustained-threshold-kwh:14.0000}") BigDecimal thresholdKwh,
            @Value("${app.rules.sustained-consecutive-count:3}") int requiredConsecutiveCount) {
        if (thresholdKwh == null || thresholdKwh.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("thresholdKwh must be > 0");
        }
        if (requiredConsecutiveCount < 2) {
            throw new IllegalArgumentException("requiredConsecutiveCount must be >= 2");
        }
        this.thresholdKwh = thresholdKwh;
        this.requiredConsecutiveCount = requiredConsecutiveCount;
    }

    @Override
    public String ruleCode() {
        return CODE;
    }

    @Override
    public RuleEvaluationResult evaluate(EnergyReadingContext currentReading, List<EnergyReadingContext> recentHistory) {
        Objects.requireNonNull(currentReading, "currentReading must not be null");
        Objects.requireNonNull(currentReading.readingTimestampUtc(), "readingTimestampUtc must not be null");
        Objects.requireNonNull(currentReading.meterId(), "meterId must not be null");

        BigDecimal effectiveThreshold = currentReading.meterSustainedThresholdKwh() != null
                ? currentReading.meterSustainedThresholdKwh() : thresholdKwh;
        List<EnergyReadingContext> sameMeterWindow = new ArrayList<>();
        if (recentHistory != null) {
            for (EnergyReadingContext item : recentHistory) {
                if (item != null
                        && Objects.equals(item.meterId(), currentReading.meterId())
                        && item.readingTimestampUtc() != null
                        && item.energyKwh() != null
                        && item.readingTimestampUtc().isBefore(currentReading.readingTimestampUtc())) {
                    sameMeterWindow.add(item);
                }
            }
        }
        sameMeterWindow.add(currentReading);
        sameMeterWindow.sort(Comparator.comparing(EnergyReadingContext::readingTimestampUtc));

        if (sameMeterWindow.size() < requiredConsecutiveCount) {
            return RuleEvaluationResult.notTriggered(CODE, currentReading.energyKwh(), effectiveThreshold);
        }

        int startIdx = sameMeterWindow.size() - requiredConsecutiveCount;
        boolean allAbove = true;
        for (int i = startIdx; i < sameMeterWindow.size(); i++) {
            if (sameMeterWindow.get(i).energyKwh().compareTo(effectiveThreshold) <= 0) {
                allAbove = false;
                break;
            }
        }

        if (allAbove) {
            String msg = String.format(
                    "Meter %d sustained consumption above its configured interval policy (> %.4f kWh) for %d consecutive intervals (latest %.4f kWh)",
                    currentReading.meterId(), effectiveThreshold, requiredConsecutiveCount, currentReading.energyKwh());
            return new RuleEvaluationResult(true, CODE, "CRITICAL",
                    currentReading.energyKwh(), effectiveThreshold, msg);
        }
        return RuleEvaluationResult.notTriggered(CODE, currentReading.energyKwh(), effectiveThreshold);
    }
}
