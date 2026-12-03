package com.smartenergy.ingestion;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface EnergyReadingRepository extends JpaRepository<EnergyReading, Long> {

    Optional<EnergyReading> findByMeterIdAndReadingTimestampUtc(Long meterId, Instant readingTimestampUtc);

    List<EnergyReading> findTop5ByMeterIdOrderByReadingTimestampUtcDesc(Long meterId);

    Page<EnergyReading> findByMeterId(Long meterId, Pageable pageable);
}
