package com.smartenergy.ingestion;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(
        name = "energy_readings",
        schema = "op",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_op_energy_readings_meter_ts",
                columnNames = {"meter_id", "reading_timestamp_utc"}
        )
)
public class EnergyReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "reading_id")
    private Long id;

    @Column(name = "meter_id", nullable = false)
    private Long meterId;

    @Column(name = "reading_timestamp_utc", nullable = false)
    private Instant readingTimestampUtc;

    @Column(name = "voltage_v", nullable = false, precision = 18, scale = 4)
    private BigDecimal voltageV;

    @Column(name = "current_a", nullable = false, precision = 18, scale = 4)
    private BigDecimal currentA;

    @Column(name = "power_w", nullable = false, precision = 18, scale = 4)
    private BigDecimal powerW;

    @Column(name = "energy_kwh", nullable = false, precision = 18, scale = 4)
    private BigDecimal energyKwh;

    @Column(name = "correlation_id", length = 64)
    private String correlationId;

    @Column(name = "source_id", length = 40)
    private String sourceId;

    @Column(name = "source_event_id", length = 120)
    private String sourceEventId;

    @Column(name = "created_at_utc", nullable = false, updatable = false)
    private Instant createdAtUtc = Instant.now();

    public EnergyReading() {}

    public EnergyReading(Long meterId, Instant readingTimestampUtc, BigDecimal voltageV,
                         BigDecimal currentA, BigDecimal powerW, BigDecimal energyKwh, String correlationId) {
        this(meterId, readingTimestampUtc, voltageV, currentA, powerW, energyKwh,
                correlationId, null, null);
    }

    public EnergyReading(Long meterId, Instant readingTimestampUtc, BigDecimal voltageV,
                         BigDecimal currentA, BigDecimal powerW, BigDecimal energyKwh, String correlationId,
                         String sourceId, String sourceEventId) {
        this.meterId = meterId;
        this.readingTimestampUtc = readingTimestampUtc;
        this.voltageV = voltageV;
        this.currentA = currentA;
        this.powerW = powerW;
        this.energyKwh = energyKwh;
        this.correlationId = correlationId;
        this.sourceId = sourceId;
        this.sourceEventId = sourceEventId;
    }

    public Long getId() { return id; }
    public Long getMeterId() { return meterId; }
    public Instant getReadingTimestampUtc() { return readingTimestampUtc; }
    public BigDecimal getVoltageV() { return voltageV; }
    public BigDecimal getCurrentA() { return currentA; }
    public BigDecimal getPowerW() { return powerW; }
    public BigDecimal getEnergyKwh() { return energyKwh; }
    public String getCorrelationId() { return correlationId; }
    public String getSourceId() { return sourceId; }
    public String getSourceEventId() { return sourceEventId; }
    public Instant getCreatedAtUtc() { return createdAtUtc; }
}
