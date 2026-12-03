package com.smartenergy.meter;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface MeterRepository extends JpaRepository<Meter, Long> {
    List<Meter> findByEquipmentId(Long equipmentId);
    List<Meter> findByEquipmentIdIn(Collection<Long> equipmentIds);
    Optional<Meter> findByMeterCode(String meterCode);
}
