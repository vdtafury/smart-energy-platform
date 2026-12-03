package com.smartenergy.security;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserSiteAccessRepository extends JpaRepository<UserSiteAccess, UserSiteAccess.UserSiteAccessId> {
    boolean existsByUserIdAndSiteId(Long userId, Long siteId);
    List<UserSiteAccess> findByUserId(Long userId);
}
