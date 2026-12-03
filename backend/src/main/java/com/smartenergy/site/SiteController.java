package com.smartenergy.site;

import com.smartenergy.security.SiteAccessAuthorizationService;
import com.smartenergy.shared.DomainExceptions;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/sites")
@Tag(name = "Sites", description = "Facility Site Management with Role-Based Site Isolation (FR-001, FR-007)")
public class SiteController {

    private final SiteRepository siteRepository;
    private final SiteAccessAuthorizationService authService;

    public SiteController(SiteRepository siteRepository, SiteAccessAuthorizationService authService) {
        this.siteRepository = siteRepository;
        this.authService = authService;
    }

    public record CreateSiteRequest(
            @NotBlank @Size(max = 32) String siteCode,
            @NotBlank @Size(max = 120) String siteName,
            @Size(max = 200) String address,
            @NotBlank @Size(max = 80) String city,
            @NotBlank @Size(max = 80) String region
    ) {}

    public record SiteResponse(
            Long siteId, String siteCode, String siteName,
            String address, String city, String region, boolean active
    ) {
        public static SiteResponse from(Site s) {
            return new SiteResponse(s.getId(), s.getSiteCode(), s.getSiteName(),
                    s.getAddress(), s.getCity(), s.getRegion(), s.isActive());
        }
    }

    @GetMapping
    @Operation(summary = "List authorized sites (ADMIN sees all; SITE_USER sees assigned sites only)")
    public List<SiteResponse> listSites(Authentication auth) {
        List<Site> sites;
        if (authService.isAdmin(auth)) {
            sites = siteRepository.findAll();
        } else {
            Set<Long> allowed = authService.getAuthorizedSiteIds(auth);
            sites = allowed.isEmpty() ? List.of() : siteRepository.findByIdIn(allowed);
        }
        return sites.stream().map(SiteResponse::from).toList();
    }

    @GetMapping("/{siteId}")
    @Operation(summary = "Get a single site by ID (enforces 403 site isolation)")
    public SiteResponse getSite(@PathVariable Long siteId, Authentication auth) {
        authService.assertCanAccessSite(auth, siteId);
        Site site = siteRepository.findById(siteId)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Site not found: " + siteId));
        return SiteResponse.from(site);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new site (ADMIN only)")
    public SiteResponse createSite(@Valid @RequestBody CreateSiteRequest request) {
        Site saved = siteRepository.save(new Site(
                request.siteCode(), request.siteName(), request.address(), request.city(), request.region()));
        return SiteResponse.from(saved);
    }
}
