package com.smartenergy.equipment;

import com.smartenergy.security.SiteAccessAuthorizationService;
import com.smartenergy.shared.DomainExceptions;
import com.smartenergy.site.SiteRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/equipment")
@Tag(name = "Equipment", description = "Site-Scoped Equipment Management (FR-001, FR-007)")
public class EquipmentController {

    private final EquipmentRepository equipmentRepository;
    private final SiteRepository siteRepository;
    private final SiteAccessAuthorizationService authService;

    public EquipmentController(
            EquipmentRepository equipmentRepository,
            SiteRepository siteRepository,
            SiteAccessAuthorizationService authService) {
        this.equipmentRepository = equipmentRepository;
        this.siteRepository = siteRepository;
        this.authService = authService;
    }

    public record CreateEquipmentRequest(
            @NotNull Long siteId,
            @NotBlank String equipmentCode,
            @NotBlank String equipmentName,
            @NotBlank String equipmentType,
            @NotNull @DecimalMin("0.0001") BigDecimal ratedPowerKw,
            String serialNumber
    ) {}

    public record EquipmentResponse(
            Long equipmentId, Long siteId, String equipmentCode,
            String equipmentName, String equipmentType,
            BigDecimal ratedPowerKw, String serialNumber, boolean active
    ) {
        public static EquipmentResponse from(Equipment e) {
            return new EquipmentResponse(e.getId(), e.getSiteId(), e.getEquipmentCode(),
                    e.getEquipmentName(), e.getEquipmentType(), e.getRatedPowerKw(),
                    e.getSerialNumber(), e.isActive());
        }
    }

    @GetMapping
    @Operation(summary = "List equipment for a specific site (enforces 403 site isolation)")
    public List<EquipmentResponse> listBySite(@RequestParam Long siteId, Authentication auth) {
        authService.assertCanAccessSite(auth, siteId);
        return equipmentRepository.findBySiteId(siteId).stream()
                .map(EquipmentResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register new equipment under a site (ADMIN only)")
    public EquipmentResponse create(@Valid @RequestBody CreateEquipmentRequest req) {
        if (!siteRepository.existsById(req.siteId())) {
            throw new DomainExceptions.ResourceNotFoundException("Site not found: " + req.siteId());
        }
        Equipment saved = equipmentRepository.save(new Equipment(
                req.siteId(), req.equipmentCode(), req.equipmentName(),
                req.equipmentType(), req.ratedPowerKw(), req.serialNumber()));
        return EquipmentResponse.from(saved);
    }
}
