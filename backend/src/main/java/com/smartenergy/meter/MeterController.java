package com.smartenergy.meter;

import com.smartenergy.equipment.Equipment;
import com.smartenergy.equipment.EquipmentRepository;
import com.smartenergy.security.SiteAccessAuthorizationService;
import com.smartenergy.shared.DomainExceptions;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/meters")
@Tag(name = "Meters", description = "Smart Meter Registry (FR-001, FR-007)")
public class MeterController {

    private final MeterRepository meterRepository;
    private final EquipmentRepository equipmentRepository;
    private final SiteAccessAuthorizationService authService;

    public MeterController(
            MeterRepository meterRepository,
            EquipmentRepository equipmentRepository,
            SiteAccessAuthorizationService authService) {
        this.meterRepository = meterRepository;
        this.equipmentRepository = equipmentRepository;
        this.authService = authService;
    }

    public record CreateMeterRequest(
            @NotNull Long equipmentId,
            @NotBlank String meterCode,
            String meterType,
            String unitOfMeasure
    ) {}

    public record MeterResponse(
            Long meterId, Long equipmentId, Long siteId,
            String meterCode, String meterType, String unitOfMeasure, String sourceId, boolean active
    ) {
        public static MeterResponse from(Meter meter, Long siteId) {
            return new MeterResponse(meter.getId(), meter.getEquipmentId(), siteId,
                    meter.getMeterCode(), meter.getMeterType(), meter.getUnitOfMeasure(),
                    meter.getSourceId(), meter.isActive());
        }
    }

    @GetMapping
    @Operation(summary = "List smart meters for an equipment unit (enforces site isolation)")
    public List<MeterResponse> listByEquipment(@RequestParam Long equipmentId, Authentication auth) {
        Equipment eq = equipmentRepository.findById(equipmentId)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Equipment not found: " + equipmentId));
        authService.assertCanAccessSite(auth, eq.getSiteId());
        return meterRepository.findByEquipmentId(equipmentId).stream()
                .map(meter -> MeterResponse.from(meter, eq.getSiteId()))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new smart meter (ADMIN only)")
    public MeterResponse create(@Valid @RequestBody CreateMeterRequest req) {
        Equipment eq = equipmentRepository.findById(req.equipmentId())
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Equipment not found: " + req.equipmentId()));
        Meter saved = meterRepository.save(new Meter(
                req.equipmentId(),
                req.meterCode(),
                req.meterType() != null && !req.meterType().isBlank() ? req.meterType() : "SMART_INTERVAL_15M",
                req.unitOfMeasure() != null && !req.unitOfMeasure().isBlank() ? req.unitOfMeasure() : "kWh"));
        return MeterResponse.from(saved, eq.getSiteId());
    }
}
