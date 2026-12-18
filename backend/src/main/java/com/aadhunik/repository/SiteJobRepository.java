package com.aadhunik.repository;

import com.aadhunik.model.SiteJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SiteJobRepository extends JpaRepository<SiteJob, Long> {
    List<SiteJob> findByStage(String stage);
}
