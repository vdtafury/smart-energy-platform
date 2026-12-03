package com.smartenergy.alerts;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    Page<Alert> findBySiteId(Long siteId, Pageable pageable);
    Page<Alert> findBySiteIdIn(Collection<Long> siteIds, Pageable pageable);
    Page<Alert> findBySiteIdAndStatus(Long siteId, AlertStatus status, Pageable pageable);
}
