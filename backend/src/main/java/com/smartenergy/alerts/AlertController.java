package com.smartenergy.alerts;

import com.smartenergy.security.SiteAccessAuthorizationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/alerts")
@Tag(name = "Alerts", description = "Operational Alert Queries & Lifecycle Transitions (FR-005, FR-006, FR-007)")
public class AlertController {

    private final AlertRepository alertRepository;
    private final AlertLifecycleService lifecycleService;
    private final SiteAccessAuthorizationService authService;

    public AlertController(
            AlertRepository alertRepository,
            AlertLifecycleService lifecycleService,
            SiteAccessAuthorizationService authService) {
        this.alertRepository = alertRepository;
        this.lifecycleService = lifecycleService;
        this.authService = authService;
    }

    public record ResolveAlertRequest(@Size(max = 500) String resolutionNote) {}

    public record AlertResponse(
            Long alertId, String alertCode, String ruleCode, String severity, AlertStatus status,
            Long siteId, Long equipmentId, Long meterId, Long triggerReadingId,
            BigDecimal measuredValueKwh, BigDecimal thresholdValueKwh, String message,
            Instant createdAtUtc, Instant acknowledgedAtUtc, String acknowledgedBy,
            Instant resolvedAtUtc, String resolvedBy, String resolutionNote
    ) {
        public static AlertResponse from(Alert a) {
            return new AlertResponse(a.getId(), a.getAlertCode(), a.getRuleCode(), a.getSeverity(), a.getStatus(),
                    a.getSiteId(), a.getEquipmentId(), a.getMeterId(), a.getTriggerReadingId(),
                    a.getMeasuredValueKwh(), a.getThresholdValueKwh(), a.getMessage(),
                    a.getCreatedAtUtc(), a.getAcknowledgedAtUtc(), a.getAcknowledgedBy(),
                    a.getResolvedAtUtc(), a.getResolvedBy(), a.getResolutionNote());
        }
    }

    @GetMapping
    @Operation(summary = "List alerts with pagination and site-level access isolation")
    public Page<AlertResponse> listAlerts(
            @RequestParam(required = false) Long siteId,
            @RequestParam(required = false) AlertStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication auth) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        PageRequest pageable = PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "createdAtUtc"));

        if (siteId != null) {
            authService.assertCanAccessSite(auth, siteId);
            Page<Alert> result = status != null
                    ? alertRepository.findBySiteIdAndStatus(siteId, status, pageable)
                    : alertRepository.findBySiteId(siteId, pageable);
            return result.map(AlertResponse::from);
        }

        if (authService.isAdmin(auth)) {
            return alertRepository.findAll(pageable).map(AlertResponse::from);
        }
        Set<Long> allowed = authService.getAuthorizedSiteIds(auth);
        return allowed.isEmpty() ? Page.empty(pageable) : alertRepository.findBySiteIdIn(allowed, pageable).map(AlertResponse::from);
    }

    @PostMapping("/{alertId}/acknowledge")
    @Operation(summary = "Transition an OPEN alert to ACKNOWLEDGED")
    public AlertResponse acknowledge(@PathVariable Long alertId, Authentication auth) {
        Alert existing = lifecycleService.getRequired(alertId);
        authService.assertCanAccessSite(auth, existing.getSiteId());
        return AlertResponse.from(lifecycleService.acknowledge(alertId, auth.getName()));
    }

    @PostMapping("/{alertId}/resolve")
    @Operation(summary = "Transition an OPEN/ACKNOWLEDGED alert to terminal RESOLVED state")
    public AlertResponse resolve(
            @PathVariable Long alertId,
            @Valid @RequestBody(required = false) ResolveAlertRequest req,
            Authentication auth) {
        Alert existing = lifecycleService.getRequired(alertId);
        authService.assertCanAccessSite(auth, existing.getSiteId());
        String note = req != null ? req.resolutionNote() : null;
        return AlertResponse.from(lifecycleService.resolve(alertId, auth.getName(), note));
    }
}
