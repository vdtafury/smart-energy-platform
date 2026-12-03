package com.smartenergy.rules;

import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Orchestrates all registered ConsumptionRule strategies without modification when new rules are added (OCP / NFR-004).
 */
@Service
public class RuleEngineService {

    private final List<ConsumptionRule> rules;

    public RuleEngineService(List<ConsumptionRule> rules) {
        this.rules = List.copyOf(rules);
    }

    public List<ConsumptionRule.RuleEvaluationResult> evaluateTriggered(
            ConsumptionRule.EnergyReadingContext currentReading,
            List<ConsumptionRule.EnergyReadingContext> recentHistory) {
        return rules.stream()
                .map(rule -> rule.evaluate(currentReading, recentHistory))
                .filter(ConsumptionRule.RuleEvaluationResult::triggered)
                .toList();
    }
}
