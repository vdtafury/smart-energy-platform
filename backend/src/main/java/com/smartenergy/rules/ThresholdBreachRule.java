package com.smartenergy.rules;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

/**
 * Triggers HIGH alert when a single 15-minute reading strictly exceeds thresholdKwh.
 */
@Component
public class ThresholdBreachRule implements ConsumptionRule {

    public static final String CODE = "THRESHOLD_BREACH";
    private final BigDecimal thresholdKwh;

    public ThresholdBreachRule(@Value("${app.rules.threshold-kwh:18.0000}") BigDecimal thresholdKwh) {
        if (thresholdKwh == null || thresholdKwh.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("thresholdKwh must be > 0");
        }
        this.thresholdKwh = thresholdKwh;
    }

    @Override
    public String ruleCode() {
        return CODE;
    }

    @Override
    public RuleEvaluationResult evaluate(EnergyReadingContext currentReading, List<EnergyReadingContext> recentHistory) {
        Objects.requireNonNull(currentReading, "currentReading must not be null");
        Objects.requireNonNull(currentReading.energyKwh(), "energyKwh must not be null");

        if (currentReading.energyKwh().compareTo(thresholdKwh) > 0) {
            String msg = String.format(
                    "Meter %d exceeded threshold: %.4f kWh > %.4f kWh",
                    currentReading.meterId(), currentReading.energyKwh(), thresholdKwh);
            return new RuleEvaluationResult(true, CODE, "HIGH",
                    currentReading.energyKwh(), thresholdKwh, msg);
        }
        return RuleEvaluationResult.notTriggered(CODE, currentReading.energyKwh(), thresholdKwh);
    }
}
