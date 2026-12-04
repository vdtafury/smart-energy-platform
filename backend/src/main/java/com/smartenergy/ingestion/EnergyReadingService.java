package com.smartenergy.ingestion;

import com.smartenergy.alerts.Alert;
import com.smartenergy.alerts.AlertLifecycleService;
import com.smartenergy.equipment.Equipment;
import com.smartenergy.equipment.EquipmentRepository;
import com.smartenergy.meter.Meter;
import com.smartenergy.meter.MeterRepository;
import com.smartenergy.rules.ConsumptionRule;
import com.smartenergy.rules.RuleEngineService;
import com.smartenergy.shared.CorrelationIdFilter;
import com.smartenergy.shared.DomainExceptions;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

/**
 * Operational Ingestion Orchestrator (FR-002 Validation, FR-003 Idempotency, FR-004 Rules, FR-005 Alerts).
 */
@Service
public class EnergyReadingService {

    private static final Logger log = LoggerFactory.getLogger(EnergyReadingService.class);

    private final EnergyReadingRepository readingRepository;
    private final MeterRepository meterRepository;
    private final EquipmentRepository equipmentRepository;
    private final RuleEngineService ruleEngineService;
    private final AlertLifecycleService alertLifecycleService;

    public EnergyReadingService(
            EnergyReadingRepository readingRepository,
            MeterRepository meterRepository,
            EquipmentRepository equipmentRepository,
            RuleEngineService ruleEngineService,
            AlertLifecycleService alertLifecycleService) {
        this.readingRepository = readingRepository;
        this.meterRepository = meterRepository;
        this.equipmentRepository = equipmentRepository;
        this.ruleEngineService = ruleEngineService;
        this.alertLifecycleService = alertLifecycleService;
    }

    public record IngestionOutcome(
            String status, // CREATED or DUPLICATE_IGNORED
            Long readingId,
            Long meterId,
            Long siteId,
            Instant readingTimestampUtc,
            BigDecimal energyKwh,
            List<String> triggeredAlertCodes
    ) {}

    @Transactional
    public IngestionOutcome ingest(
            Long meterId, Instant readingTimestampUtc, BigDecimal voltageV,
            BigDecimal currentA, BigDecimal powerW, BigDecimal energyKwh) {
        return ingest(meterId, readingTimestampUtc, voltageV, currentA, powerW, energyKwh, null, null);
    }

    @Transactional
    public IngestionOutcome ingest(
            Long meterId, Instant readingTimestampUtc, BigDecimal voltageV,
            BigDecimal currentA, BigDecimal powerW, BigDecimal energyKwh,
            String sourceId, String sourceEventId) {
        validateCanonicalReading(meterId, readingTimestampUtc, voltageV, currentA, powerW, energyKwh);
        Meter meter = meterRepository.findById(meterId)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Meter not found: " + meterId));
        Equipment equipment = equipmentRepository.findById(meter.getEquipmentId())
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Equipment not found: " + meter.getEquipmentId()));

        // Pre-check idempotency (fast path)
        Optional<EnergyReading> existing = readingRepository.findByMeterIdAndReadingTimestampUtc(meterId, readingTimestampUtc);
        if (existing.isPresent()) {
            log.info("event=duplicate_reading_ignored meterId={} ts={}", meterId, readingTimestampUtc);
            return new IngestionOutcome("DUPLICATE_IGNORED", existing.get().getId(), meterId,
                    equipment.getSiteId(), readingTimestampUtc, existing.get().getEnergyKwh(), List.of());
        }

        // Load recent history for same meter before saving
        List<ConsumptionRule.EnergyReadingContext> history = readingRepository
                .findTop5ByMeterIdOrderByReadingTimestampUtcDesc(meterId).stream()
                .map(r -> new ConsumptionRule.EnergyReadingContext(
                        r.getId(), equipment.getSiteId(), equipment.getId(),
                        r.getMeterId(), r.getReadingTimestampUtc(), r.getEnergyKwh(),
                        meter.getThresholdKwh(), meter.getSustainedThresholdKwh()))
                .toList();

        String correlationId = MDC.get(CorrelationIdFilter.MDC_KEY);
        EnergyReading saved;
        try {
            saved = readingRepository.saveAndFlush(new EnergyReading(
                    meterId, readingTimestampUtc, voltageV, currentA, powerW, energyKwh,
                    correlationId, sourceId, sourceEventId));
        } catch (DataIntegrityViolationException raceDuplicate) {
            // Concurrent race-condition idempotency safety net backed by DB unique constraint
            EnergyReading winner = readingRepository.findByMeterIdAndReadingTimestampUtc(meterId, readingTimestampUtc)
                    .orElseThrow(() -> raceDuplicate);
            log.info("event=concurrent_duplicate_reading_ignored meterId={} ts={}", meterId, readingTimestampUtc);
            return new IngestionOutcome("DUPLICATE_IGNORED", winner.getId(), meterId,
                    equipment.getSiteId(), readingTimestampUtc, winner.getEnergyKwh(), List.of());
        }

        ConsumptionRule.EnergyReadingContext currentCtx = new ConsumptionRule.EnergyReadingContext(
                saved.getId(), equipment.getSiteId(), equipment.getId(),
                meterId, readingTimestampUtc, energyKwh,
                meter.getThresholdKwh(), meter.getSustainedThresholdKwh());

        List<String> alertCodes = ruleEngineService.evaluateTriggered(currentCtx, history).stream()
                .map(eval -> alertLifecycleService.createAlert(currentCtx, eval))
                .map(Alert::getAlertCode)
                .toList();

        log.info("event=reading_ingested readingId={} meterId={} siteId={} energyKwh={} triggeredAlerts={}",
                saved.getId(), meterId, equipment.getSiteId(), energyKwh, alertCodes.size());

        return new IngestionOutcome("CREATED", saved.getId(), meterId,
                equipment.getSiteId(), readingTimestampUtc, energyKwh, alertCodes);
    }

    public static void validateCanonicalReading(
            Long meterId, Instant timestamp, BigDecimal voltage,
            BigDecimal current, BigDecimal power, BigDecimal energy) {
        if (meterId == null || meterId <= 0) {
            throw new IllegalArgumentException("meterId must be a positive integer.");
        }
        if (timestamp == null) {
            throw new IllegalArgumentException("readingTimestampUtc is required.");
        }
        validateOptionalMeasurement("voltageV", voltage);
        validateOptionalMeasurement("currentA", current);
        validateOptionalMeasurement("powerW", power);
        if (energy == null) {
            throw new IllegalArgumentException("energyKwh is required; an unmeasured interval cannot be invented.");
        }
        validateOptionalMeasurement("energyKwh", energy);
    }

    private static void validateOptionalMeasurement(String field, BigDecimal value) {
        if (value != null && value.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(field + " must be null (not measured) or a number greater than or equal to zero.");
        }
    }
}
