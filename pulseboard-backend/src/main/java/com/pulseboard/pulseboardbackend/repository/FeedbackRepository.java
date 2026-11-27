package com.pulseboard.pulseboardbackend.repository;

import com.pulseboard.pulseboardbackend.entity.Feedback;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;

public interface FeedbackRepository extends
        JpaRepository<Feedback, Long>,
        JpaSpecificationExecutor<Feedback> {

    @EntityGraph(attributePaths = "analysis")
    Optional<Feedback> findWithAnalysisById(Long id);

    Page<Feedback> findByAnalysisStatusOrderByCreatedAtAsc(
            AnalysisStatus analysisStatus,
            Pageable pageable
    );
}