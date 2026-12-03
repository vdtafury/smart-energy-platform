package com.smartenergy.ingestion;

import com.smartenergy.equipment.Equipment;
import com.smartenergy.equipment.EquipmentRepository;
import com.smartenergy.meter.Meter;
import com.smartenergy.meter.MeterRepository;
import com.smartenergy.security.SiteAccessAuthorizationService;
import com.smartenergy.shared.DomainExceptions;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;

@RestController
@RequestMapping("/api/v1/readings")
@Tag(name = "Energy Readings", description = "Idempotent Reading Ingestion & Site-Scoped Queries (FR-002, FR-003, FR-006)")
public class EnergyReadingController {

    private final EnergyReadingService readingService;
    private final EnergyReadingRepository readingRepository;
    private final MeterRepository meterRepository;
    private final EquipmentRepository equipmentRepository;
    private final SiteAccessAuthorizationService authService;

    public EnergyReadingController(
            EnergyReadingService readingService,
            EnergyReadingRepository readingRepository,
            MeterRepository meterRepository,
            EquipmentRepository equipmentRepository,
            SiteAccessAuthorizationService authService) {
        this.readingService = readingService;
        this.readingRepository = readingRepository;
        this.meterRepository = meterRepository;
        this.equipmentRepository = equipmentRepository;
        this.authService = authService;
    }

    public record IngestReadingRequest(
            @NotNull @Positive Long meterId,
            @NotNull Instant readingTimestampUtc,
            @NotNull @DecimalMin("0.0") BigDecimal voltageV,
            @NotNull @DecimalMin("0.0") BigDecimal currentA,
            @NotNull @DecimalMin("0.0") BigDecimal powerW,
            @NotNull @DecimalMin("0.0") BigDecimal energyKwh
    ) {}

    public record ReadingResponse(
            Long readingId, Long meterId, Instant readingTimestampUtc,
            BigDecimal voltageV, BigDecimal currentA, BigDecimal powerW, BigDecimal energyKwh
    ) {
        static ReadingResponse from(EnergyReading r) {
            return new ReadingResponse(r.getId(), r.getMeterId(), r.getReadingTimestampUtc(),
                    r.getVoltageV(), r.getCurrentA(), r.getPowerW(), r.getEnergyKwh());
        }
    }

    @PostMapping
    @Operation(summary = "Ingest a timestamped meter reading (201 Created for new; 200 DUPLICATE_IGNORED for retry)")
    public ResponseEntity<EnergyReadingService.IngestionOutcome> ingest(
            @Valid @RequestBody IngestReadingRequest req, Authentication auth) {
        Meter meter = meterRepository.findById(req.meterId())
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Meter not found: " + req.meterId()));
        Equipment eq = equipmentRepository.findById(meter.getEquipmentId())
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Equipment not found: " + meter.getEquipmentId()));
        authService.assertCanAccessSite(auth, eq.getSiteId());

        EnergyReadingService.IngestionOutcome outcome = readingService.ingest(
                req.meterId(), req.readingTimestampUtc(),
                req.voltageV(), req.currentA(), req.powerW(), req.energyKwh());

        HttpStatus status = "CREATED".equals(outcome.status()) ? HttpStatus.CREATED : HttpStatus.OK;
        return ResponseEntity.status(status).body(outcome);
    }

    @GetMapping
    @Operation(summary = "Query operational readings for a meter with pagination (enforces site isolation)")
    public Page<ReadingResponse> listByMeter(
            @RequestParam Long meterId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication auth) {
        Meter meter = meterRepository.findById(meterId)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Meter not found: " + meterId));
        Equipment eq = equipmentRepository.findById(meter.getEquipmentId())
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Equipment not found: " + meter.getEquipmentId()));
        authService.assertCanAccessSite(auth, eq.getSiteId());

        int safeSize = Math.min(Math.max(size, 1), 100);
        PageRequest pageable = PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "readingTimestampUtc"));
        return readingRepository.findByMeterId(meterId, pageable).map(ReadingResponse::from);
    }
}
