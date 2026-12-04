package com.smartenergy.meter;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "meters", schema = "op")
public class Meter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "meter_id")
    private Long id;

    @Column(name = "equipment_id", nullable = false)
    private Long equipmentId;

    @Column(name = "meter_code", nullable = false, unique = true, length = 40)
    private String meterCode;

    @Column(name = "meter_type", nullable = false, length = 60)
    private String meterType = "SMART_INTERVAL_15M";

    @Column(name = "unit_of_measure", nullable = false, length = 16)
    private String unitOfMeasure = "kWh";

    @Column(name = "source_id", length = 40)
    private String sourceId;

    @Column(name = "threshold_kwh", nullable = false, precision = 18, scale = 4)
    private java.math.BigDecimal thresholdKwh = new java.math.BigDecimal("18.0000");

    @Column(name = "sustained_threshold_kwh", nullable = false, precision = 18, scale = 4)
    private java.math.BigDecimal sustainedThresholdKwh = new java.math.BigDecimal("14.0000");

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at_utc", nullable = false, updatable = false)
    private Instant createdAtUtc = Instant.now();

    @Column(name = "updated_at_utc", nullable = false)
    private Instant updatedAtUtc = Instant.now();

    public Meter() {}

    public Meter(Long equipmentId, String meterCode, String meterType, String unitOfMeasure) {
        this.equipmentId = equipmentId;
        this.meterCode = meterCode;
        this.meterType = meterType;
        this.unitOfMeasure = unitOfMeasure;
    }

    public Long getId() { return id; }
    public Long getEquipmentId() { return equipmentId; }
    public String getMeterCode() { return meterCode; }
    public String getMeterType() { return meterType; }
    public String getUnitOfMeasure() { return unitOfMeasure; }
    public String getSourceId() { return sourceId; }
    public java.math.BigDecimal getThresholdKwh() { return thresholdKwh; }
    public java.math.BigDecimal getSustainedThresholdKwh() { return sustainedThresholdKwh; }
    public boolean isActive() { return active; }
}
