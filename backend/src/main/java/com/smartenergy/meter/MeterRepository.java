package com.smartenergy.meter;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MeterRepository extends JpaRepository<Meter, Long> {
    List<Meter> findByEquipmentId(Long equipmentId);
}
