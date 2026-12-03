package com.smartenergy.equipment;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    List<Equipment> findBySiteId(Long siteId);
    List<Equipment> findBySiteIdIn(Collection<Long> siteIds);
}
