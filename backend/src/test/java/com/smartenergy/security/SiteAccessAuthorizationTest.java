package com.smartenergy.security;

import com.smartenergy.shared.DomainExceptions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * Security & Site-Level Data Isolation Tests (ASE Module 10; FR-007, NFR-002).
 */
class SiteAccessAuthorizationTest {

    @Test
    @DisplayName("ADMIN can access any site; SITE_USER is isolated strictly to assigned sites")
    void shouldEnforceSiteLevelDataIsolation() {
        AppUserRepository userRepo = mock(AppUserRepository.class);
        UserSiteAccessRepository accessRepo = mock(UserSiteAccessRepository.class);

        AppUser cairoOp = mock(AppUser.class);
        when(cairoOp.getId()).thenReturn(2L);
        when(userRepo.findByUsernameAndActiveTrue("cairo_operator")).thenReturn(Optional.of(cairoOp));
        when(accessRepo.existsByUserIdAndSiteId(2L, 1L)).thenReturn(true);
        when(accessRepo.existsByUserIdAndSiteId(2L, 2L)).thenReturn(false);

        SiteAccessAuthorizationService service = new SiteAccessAuthorizationService(userRepo, accessRepo);

        var adminAuth = new UsernamePasswordAuthenticationToken(
                "admin", "n/a", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        var siteUserAuth = new UsernamePasswordAuthenticationToken(
                "cairo_operator", "n/a", List.of(new SimpleGrantedAuthority("ROLE_SITE_USER")));

        assertThatCode(() -> service.assertCanAccessSite(adminAuth, 1L)).doesNotThrowAnyException();
        assertThatCode(() -> service.assertCanAccessSite(adminAuth, 2L)).doesNotThrowAnyException();
        assertThatCode(() -> service.assertCanAccessSite(siteUserAuth, 1L)).doesNotThrowAnyException();

        assertThatThrownBy(() -> service.assertCanAccessSite(siteUserAuth, 2L))
                .isInstanceOf(DomainExceptions.ForbiddenSiteAccessException.class)
                .hasMessageContaining("siteId=2");
    }
}
