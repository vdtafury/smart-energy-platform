package com.smartenergy.site;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;

public interface SiteRepository extends JpaRepository<Site, Long> {
    List<Site> findByIdIn(Collection<Long> ids);
}
