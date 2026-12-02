package com.pulseboard.pulseboardbackend.repository;

import com.pulseboard.pulseboardbackend.entity.FeedbackRecurringPattern;
import com.pulseboard.pulseboardbackend.entity.FeedbackRecurringPatternId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;

public interface FeedbackRecurringPatternRepository
        extends JpaRepository<FeedbackRecurringPattern, FeedbackRecurringPatternId> {

    @EntityGraph(attributePaths = {
            "feedback",
            "feedback.analysis"
    })
    Page<FeedbackRecurringPattern> findByRecurringPattern_Id(
            Long patternId,
            Pageable pageable
    );

    long countByRecurringPattern_Id(Long patternId);

    void deleteByRecurringPattern_Id(Long patternId);
}