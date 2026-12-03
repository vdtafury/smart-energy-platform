package com.smartenergy.security;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.Instant;
import java.util.Objects;

@Entity
@Table(name = "user_site_access", schema = "op")
@IdClass(UserSiteAccess.UserSiteAccessId.class)
public class UserSiteAccess {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Id
    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "granted_at_utc", nullable = false, updatable = false)
    private Instant grantedAtUtc = Instant.now();

    public UserSiteAccess() {}

    public UserSiteAccess(Long userId, Long siteId) {
        this.userId = userId;
        this.siteId = siteId;
    }

    public Long getUserId() { return userId; }
    public Long getSiteId() { return siteId; }

    public static class UserSiteAccessId implements Serializable {
        private Long userId;
        private Long siteId;

        public UserSiteAccessId() {}
        public UserSiteAccessId(Long userId, Long siteId) {
            this.userId = userId;
            this.siteId = siteId;
        }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof UserSiteAccessId that)) return false;
            return Objects.equals(userId, that.userId) && Objects.equals(siteId, that.siteId);
        }

        @Override
        public int hashCode() {
            return Objects.hash(userId, siteId);
        }
    }
}
