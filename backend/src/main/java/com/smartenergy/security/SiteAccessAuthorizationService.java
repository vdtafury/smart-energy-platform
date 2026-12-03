package com.smartenergy.security;

import com.smartenergy.shared.DomainExceptions;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.stream.Collectors;

/**
 * Centralized RBAC & Site-Level Data Isolation Guard (FR-007 / NFR-002 / ADR-0006).
 * Prevents IDOR by verifying every SITE_USER request against op.user_site_access server-side.
 */
@Service
public class SiteAccessAuthorizationService implements UserDetailsService {

    private final AppUserRepository userRepository;
    private final UserSiteAccessRepository siteAccessRepository;

    public SiteAccessAuthorizationService(
            AppUserRepository userRepository,
            UserSiteAccessRepository siteAccessRepository) {
        this.userRepository = userRepository;
        this.siteAccessRepository = siteAccessRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        AppUser user = userRepository.findByUsernameAndActiveTrue(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
        return User.withUsername(user.getUsername())
                .password(user.getPasswordHash())
                .roles(user.getRole())
                .build();
    }

    public boolean isAdmin(Authentication auth) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    public void assertCanAccessSite(Authentication auth, Long siteId) {
        if (auth == null || !auth.isAuthenticated()) {
            throw new DomainExceptions.ForbiddenSiteAccessException("Unauthenticated access denied.");
        }
        if (isAdmin(auth)) {
            return;
        }
        AppUser user = userRepository.findByUsernameAndActiveTrue(auth.getName())
                .orElseThrow(() -> new DomainExceptions.ForbiddenSiteAccessException("Unknown user."));
        if (!siteAccessRepository.existsByUserIdAndSiteId(user.getId(), siteId)) {
            throw new DomainExceptions.ForbiddenSiteAccessException(
                    "User '" + auth.getName() + "' is not authorized to access siteId=" + siteId);
        }
    }

    public Set<Long> getAuthorizedSiteIds(Authentication auth) {
        AppUser user = userRepository.findByUsernameAndActiveTrue(auth.getName())
                .orElseThrow(() -> new DomainExceptions.ForbiddenSiteAccessException("Unknown user."));
        return siteAccessRepository.findByUserId(user.getId()).stream()
                .map(UserSiteAccess::getSiteId)
                .collect(Collectors.toSet());
    }
}
