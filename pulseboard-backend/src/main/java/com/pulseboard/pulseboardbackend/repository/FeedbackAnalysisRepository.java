package com.pulseboard.pulseboardbackend.repository;

import com.pulseboard.pulseboardbackend.entity.FeedbackAnalysis;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.repository.projection.DistributionProjection;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;

import java.util.Collection;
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

    @Query("""
        SELECT
            fa.sentiment AS label,
            COUNT(fa.id) AS count
        FROM FeedbackAnalysis fa
        JOIN fa.feedback f
        WHERE f.analysisStatus = :completed
          AND (
              :applyDateFilter = false
              OR (
                  f.feedbackDate >= :startDate
                  AND f.feedbackDate <= :endDate
              )
          )
        GROUP BY fa.sentiment
        ORDER BY fa.sentiment
        """)
    List<DistributionProjection> getSentimentDistribution(
            @Param("completed") AnalysisStatus completed,
            @Param("applyDateFilter") boolean applyDateFilter,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Query("""
        SELECT
            fa.category AS label,
            COUNT(fa.id) AS count
        FROM FeedbackAnalysis fa
        JOIN fa.feedback f
        WHERE f.analysisStatus = :completed
          AND (
              :applyDateFilter = false
              OR (
                  f.feedbackDate >= :startDate
                  AND f.feedbackDate <= :endDate
              )
          )
        GROUP BY fa.category
        ORDER BY COUNT(fa.id) DESC
        """)
    List<DistributionProjection> getCategoryDistribution(
            @Param("completed") AnalysisStatus completed,
            @Param("applyDateFilter") boolean applyDateFilter,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            Pageable pageable
    );

    @Query("""
        SELECT
            fa.urgency AS label,
            COUNT(fa.id) AS count
        FROM FeedbackAnalysis fa
        JOIN fa.feedback f
        WHERE f.analysisStatus = :completed
          AND (
              :applyDateFilter = false
              OR (
                  f.feedbackDate >= :startDate
                  AND f.feedbackDate <= :endDate
              )
          )
        GROUP BY fa.urgency
        ORDER BY fa.urgency
        """)
    List<DistributionProjection> getUrgencyDistribution(
            @Param("completed") AnalysisStatus completed,
            @Param("applyDateFilter") boolean applyDateFilter,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    List<FeedbackAnalysis> findByFeedback_IdIn(
            Collection<Long> feedbackIds
    );
}