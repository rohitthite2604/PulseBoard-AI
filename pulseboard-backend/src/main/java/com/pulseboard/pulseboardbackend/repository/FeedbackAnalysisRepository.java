package com.pulseboard.pulseboardbackend.repository;

import com.pulseboard.pulseboardbackend.entity.FeedbackAnalysis;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FeedbackAnalysisRepository
        extends JpaRepository<FeedbackAnalysis, Long> {

    @Query("""
            SELECT DISTINCT fa.category
            FROM FeedbackAnalysis fa
            ORDER BY fa.category
            """)
    List<String> findDistinctCategories();

    @EntityGraph(attributePaths = "feedback")
    List<FeedbackAnalysis> findByCategoryIgnoreCaseOrderByAnalyzedAtDesc(
            String category
    );
}