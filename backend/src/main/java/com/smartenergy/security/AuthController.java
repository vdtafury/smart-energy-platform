package com.smartenergy.security;

import com.smartenergy.site.Site;
import com.smartenergy.site.SiteRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Current authenticated identity and server-authorized site scope")
public class AuthController {

    private final SiteAccessAuthorizationService authorizationService;
    private final SiteRepository siteRepository;

    public AuthController(SiteAccessAuthorizationService authorizationService, SiteRepository siteRepository) {
        this.authorizationService = authorizationService;
        this.siteRepository = siteRepository;
    }

    @GetMapping("/me")
    @Operation(summary = "Validate HTTP Basic credentials and return the current role and site scope")
    public AuthenticatedUserResponse me(Authentication authentication) {
        boolean admin = authorizationService.isAdmin(authentication);
        Set<Long> siteIds = admin
                ? siteRepository.findAll().stream().map(Site::getId).collect(Collectors.toSet())
                : authorizationService.getAuthorizedSiteIds(authentication);
        return new AuthenticatedUserResponse(
                authentication.getName(), admin ? "ADMIN" : "SITE_USER", siteIds);
    }
}
