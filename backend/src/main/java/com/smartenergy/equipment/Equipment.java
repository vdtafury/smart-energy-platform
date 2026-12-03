package com.smartenergy.equipment;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "equipment", schema = "op")
public class Equipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "equipment_id")
    private Long id;

    @Column(name = "site_id", nullable = false)
    private Long siteId;

    @Column(name = "equipment_code", nullable = false, unique = true, length = 40)
    private String equipmentCode;

    @Column(name = "equipment_name", nullable = false, length = 120)
    private String equipmentName;

    @Column(name = "equipment_type", nullable = false, length = 80)
    private String equipmentType;

    @Column(name = "rated_power_kw", nullable = false, precision = 12, scale = 4)
    private BigDecimal ratedPowerKw;

    @Column(name = "serial_number", unique = true, length = 100)
    private String serialNumber;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at_utc", nullable = false, updatable = false)
    private Instant createdAtUtc = Instant.now();

    @Column(name = "updated_at_utc", nullable = false)
    private Instant updatedAtUtc = Instant.now();

    public Equipment() {}

    public Equipment(Long siteId, String equipmentCode, String equipmentName,
                     String equipmentType, BigDecimal ratedPowerKw, String serialNumber) {
        this.siteId = siteId;
        this.equipmentCode = equipmentCode;
        this.equipmentName = equipmentName;
        this.equipmentType = equipmentType;
        this.ratedPowerKw = ratedPowerKw;
        this.serialNumber = serialNumber;
    }

    public Long getId() { return id; }
    public Long getSiteId() { return siteId; }
    public String getEquipmentCode() { return equipmentCode; }
    public String getEquipmentName() { return equipmentName; }
    public String getEquipmentType() { return equipmentType; }
    public BigDecimal getRatedPowerKw() { return ratedPowerKw; }
    public String getSerialNumber() { return serialNumber; }
    public boolean isActive() { return active; }
}
