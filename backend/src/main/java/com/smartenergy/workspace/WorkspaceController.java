package com.smartenergy.workspace;

import com.smartenergy.alerts.Alert;
import com.smartenergy.alerts.AlertController;
import com.smartenergy.alerts.AlertRepository;
import com.smartenergy.equipment.Equipment;
import com.smartenergy.equipment.EquipmentController;
import com.smartenergy.equipment.EquipmentRepository;
import com.smartenergy.meter.Meter;
import com.smartenergy.meter.MeterController;
import com.smartenergy.meter.MeterRepository;
import com.smartenergy.security.AuthenticatedUserResponse;
import com.smartenergy.security.SiteAccessAuthorizationService;
import com.smartenergy.site.Site;
import com.smartenergy.site.SiteController;
import com.smartenergy.site.SiteRepository;
import com.smartenergy.telemetry.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Read-only operational bootstrap; intentionally contains no OLAP or dw.* access. */
@RestController
@RequestMapping("/api/v1/workspace")
@Tag(name = "Operational Workspace", description = "Single site-scoped bootstrap for the Next.js product workspace")
public class WorkspaceController {

    private final SiteRepository siteRepository;
    private final EquipmentRepository equipmentRepository;
    private final MeterRepository meterRepository;
    private final AlertRepository alertRepository;
    private final TelemetrySourceRepository sourceRepository;
    private final SourceTelemetryService telemetryService;
    private final SiteAccessAuthorizationService authorizationService;

    public WorkspaceController(
            SiteRepository siteRepository,
            EquipmentRepository equipmentRepository,
            MeterRepository meterRepository,
            AlertRepository alertRepository,
            TelemetrySourceRepository sourceRepository,
            SourceTelemetryService telemetryService,
            SiteAccessAuthorizationService authorizationService) {
        this.siteRepository = siteRepository;
        this.equipmentRepository = equipmentRepository;
        this.meterRepository = meterRepository;
        this.alertRepository = alertRepository;
        this.sourceRepository = sourceRepository;
        this.telemetryService = telemetryService;
        this.authorizationService = authorizationService;
    }

    public record WorkspaceResponse(
            AuthenticatedUserResponse user,
            List<SiteController.SiteResponse> sites,
            List<EquipmentController.EquipmentResponse> equipment,
            List<MeterController.MeterResponse> meters,
            List<TelemetrySourceResponse> sources,
            List<TelemetryEventResponse> events,
            List<AlertController.AlertResponse> alerts
    ) {}

    @GetMapping
    @Transactional(readOnly = true)
    @Operation(summary = "Load authorized operational master data, recent source outcomes, and alerts")
    public WorkspaceResponse workspace(Authentication authentication) {
        boolean admin = authorizationService.isAdmin(authentication);
        Set<Long> allowedSites = admin ? Set.of() : authorizationService.getAuthorizedSiteIds(authentication);
        List<Site> sites = (admin ? siteRepository.findAll() : siteRepository.findByIdIn(allowedSites))
                .stream().sorted(Comparator.comparing(Site::getId)).toList();
        Set<Long> visibleSiteIds = sites.stream().map(Site::getId).collect(Collectors.toSet());

        List<Equipment> equipment = (visibleSiteIds.isEmpty()
                ? List.<Equipment>of()
                : equipmentRepository.findBySiteIdIn(visibleSiteIds))
                .stream().sorted(Comparator.comparing(Equipment::getId)).toList();
        Map<Long, Equipment> equipmentById = equipment.stream()
                .collect(Collectors.toMap(Equipment::getId, Function.identity()));
        List<Meter> meters = (equipment.isEmpty()
                ? List.<Meter>of()
                : meterRepository.findByEquipmentIdIn(equipmentById.keySet()))
                .stream().sorted(Comparator.comparing(Meter::getId)).toList();

        PageRequest alertPage = PageRequest.of(0, 100, Sort.by(Sort.Direction.DESC, "createdAtUtc"));
        List<Alert> alerts = admin
                ? alertRepository.findAll(alertPage).getContent()
                : visibleSiteIds.isEmpty() ? List.of() : alertRepository.findBySiteIdIn(visibleSiteIds, alertPage).getContent();

        List<TelemetrySourceResponse> sources = sourceRepository.findAll().stream()
                .filter(source -> source.getSiteId() == null || visibleSiteIds.contains(source.getSiteId()))
                .sorted(Comparator.comparing(TelemetrySource::getSourceId))
                .map(TelemetrySourceResponse::from)
                .toList();

        AuthenticatedUserResponse user = new AuthenticatedUserResponse(
                authentication.getName(), admin ? "ADMIN" : "SITE_USER", visibleSiteIds);
        return new WorkspaceResponse(
                user,
                sites.stream().map(SiteController.SiteResponse::from).toList(),
                equipment.stream().map(EquipmentController.EquipmentResponse::from).toList(),
                meters.stream().map(meter -> MeterController.MeterResponse.from(
                        meter, equipmentById.get(meter.getEquipmentId()).getSiteId())).toList(),
                sources,
                telemetryService.recentEvents(authentication),
                alerts.stream().map(AlertController.AlertResponse::from).toList());
    }
}
