package com.smartenergy.rules;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Curriculum-Aligned Test Suite (Prof. Dr. Farouk Ibrahim — Lectures 5-6 System Testing):
 * Demonstrates Black-Box Boundary Value Analysis (BVA), Equivalence Partitioning (EP),
 * and White-Box Decision Testing on ConsumptionRule Strategy implementations.
 */
class RuleEngineEpBvaDecisionTest {

    private static ConsumptionRule.EnergyReadingContext ctx(Long meterId, String isoUtc, String kwh) {
        return new ConsumptionRule.EnergyReadingContext(
                1L, 1L, 1L, meterId, Instant.parse(isoUtc), new BigDecimal(kwh));
    }

    @Test
    @DisplayName("BVA: ThresholdBreachRule boundary values around 18.0000 kWh (threshold-0.0001, threshold, threshold+0.0001)")
    void shouldRespectExactBoundaries_whenEvaluatingThresholdBreachRule() {
        ThresholdBreachRule rule = new ThresholdBreachRule(new BigDecimal("18.0000"));

        assertThat(rule.evaluate(ctx(101L, "2026-12-01T14:00:00Z", "17.9999"), List.of()).triggered()).isFalse();
        assertThat(rule.evaluate(ctx(101L, "2026-12-01T14:15:00Z", "18.0000"), List.of()).triggered()).isFalse();

        ConsumptionRule.RuleEvaluationResult above =
                rule.evaluate(ctx(101L, "2026-12-01T14:30:00Z", "18.0001"), List.of());
        assertThat(above.triggered()).isTrue();
        assertThat(above.severity()).isEqualTo("HIGH");
    }

    @Test
    @DisplayName("White-Box Decision: SustainedHighConsumptionRule ignores unrelated meters and triggers only on 3 consecutive intervals")
    void shouldIsolateSameMeterHistory_whenEvaluatingSustainedHighConsumption() {
        SustainedHighConsumptionRule rule = new SustainedHighConsumptionRule(new BigDecimal("14.0000"), 3);

        // Mixed meters (102 should be ignored when evaluating meter 101)
        List<ConsumptionRule.EnergyReadingContext> mixedHistory = List.of(
                ctx(102L, "2026-12-01T13:30:00Z", "20.0000"),
                ctx(102L, "2026-12-01T13:45:00Z", "21.0000"),
                ctx(101L, "2026-12-01T13:45:00Z", "15.0000")
        );
        assertThat(rule.evaluate(ctx(101L, "2026-12-01T14:00:00Z", "15.5000"), mixedHistory).triggered()).isFalse();

        // Same meter 101 with 3 consecutive high intervals -> CRITICAL
        List<ConsumptionRule.EnergyReadingContext> sameMeterHigh = List.of(
                ctx(101L, "2026-12-01T13:30:00Z", "14.5000"),
                ctx(101L, "2026-12-01T13:45:00Z", "15.1000")
        );
        ConsumptionRule.RuleEvaluationResult triggered =
                rule.evaluate(ctx(101L, "2026-12-01T14:00:00Z", "16.2000"), sameMeterHigh);
        assertThat(triggered.triggered()).isTrue();
        assertThat(triggered.severity()).isEqualTo("CRITICAL");
    }

    @Test
    @DisplayName("Polymorphism / OCP: RuleEngineService evaluates custom plugin rule without code modification")
    void shouldSupportCustomRuleStrategy_withoutModifyingRuleEngine() {
        ConsumptionRule customRule = new ConsumptionRule() {
            @Override public String ruleCode() { return "CUSTOM_SPIKE"; }
            @Override public RuleEvaluationResult evaluate(EnergyReadingContext c, List<EnergyReadingContext> h) {
                return new RuleEvaluationResult(true, ruleCode(), "MEDIUM", c.energyKwh(), BigDecimal.TEN, "Custom triggered");
            }
        };
        RuleEngineService engine = new RuleEngineService(List.of(
                new ThresholdBreachRule(new BigDecimal("18.0000")),
                customRule
        ));
        List<ConsumptionRule.RuleEvaluationResult> results =
                engine.evaluateTriggered(ctx(101L, "2026-12-01T14:00:00Z", "5.0000"), List.of());
        assertThat(results).hasSize(1);
        assertThat(results.get(0).ruleCode()).isEqualTo("CUSTOM_SPIKE");
    }
}
