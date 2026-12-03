package com.smartenergy.site;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "sites", schema = "op")
public class Site {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "site_id")
    private Long id;

    @Column(name = "site_code", nullable = false, unique = true, length = 32)
    private String siteCode;

    @Column(name = "site_name", nullable = false, length = 120)
    private String siteName;

    @Column(length = 200)
    private String address;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false, length = 80)
    private String region;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at_utc", nullable = false, updatable = false)
    private Instant createdAtUtc = Instant.now();

    @Column(name = "updated_at_utc", nullable = false)
    private Instant updatedAtUtc = Instant.now();

    public Site() {}

    public Site(String siteCode, String siteName, String address, String city, String region) {
        this.siteCode = siteCode;
        this.siteName = siteName;
        this.address = address;
        this.city = city;
        this.region = region;
    }

    public Long getId() { return id; }
    public String getSiteCode() { return siteCode; }
    public String getSiteName() { return siteName; }
    public String getAddress() { return address; }
    public String getCity() { return city; }
    public String getRegion() { return region; }
    public boolean isActive() { return active; }

    public void update(String siteName, String address, String city, String region, boolean active) {
        this.siteName = siteName;
        this.address = address;
        this.city = city;
        this.region = region;
        this.active = active;
        this.updatedAtUtc = Instant.now();
    }
}
