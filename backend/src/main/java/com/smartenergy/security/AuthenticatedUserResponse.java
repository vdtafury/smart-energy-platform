package com.smartenergy.security;

import java.util.Set;

public record AuthenticatedUserResponse(String username, String role, Set<Long> siteIds) {
}
