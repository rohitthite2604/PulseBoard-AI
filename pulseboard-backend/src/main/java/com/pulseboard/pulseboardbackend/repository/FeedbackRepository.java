package com.pulseboard.pulseboardbackend.repository;

import com.pulseboard.pulseboardbackend.entity.Feedback;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.pulseboard.pulseboardbackend.repository.projection.DashboardOverviewProjection;
import com.pulseboard.pulseboardbackend.repository.projection.DistributionProjection;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;

import java.time.LocalDate;
import java.util.List;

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

    @Query("""
        SELECT
            COUNT(f.id) AS totalFeedback,

            COALESCE(SUM(
                CASE WHEN f.analysisStatus = :completed
                THEN 1L ELSE 0L END
            ), 0L) AS analyzedFeedback,

            COALESCE(SUM(
                CASE WHEN f.analysisStatus = :pending
                THEN 1L ELSE 0L END
            ), 0L) AS pendingFeedback,

            COALESCE(SUM(
                CASE WHEN f.analysisStatus = :failed
                THEN 1L ELSE 0L END
            ), 0L) AS failedFeedback,

            COALESCE(SUM(
                CASE WHEN f.analysisStatus = :completed
                AND a.sentiment = 'POSITIVE'
                THEN 1L ELSE 0L END
            ), 0L) AS positiveFeedback,

            COALESCE(SUM(
                CASE WHEN f.analysisStatus = :completed
                AND a.sentiment = 'NEUTRAL'
                THEN 1L ELSE 0L END
            ), 0L) AS neutralFeedback,

            COALESCE(SUM(
                CASE WHEN f.analysisStatus = :completed
                AND a.sentiment = 'NEGATIVE'
                THEN 1L ELSE 0L END
            ), 0L) AS negativeFeedback

        FROM Feedback f
        LEFT JOIN f.analysis a

        WHERE (
            :applyDateFilter = false
            OR (
                f.feedbackDate >= :startDate
                AND f.feedbackDate <= :endDate
            )
        )
        """)
    DashboardOverviewProjection getDashboardOverview(
            @Param("completed") AnalysisStatus completed,
            @Param("pending") AnalysisStatus pending,
            @Param("failed") AnalysisStatus failed,
            @Param("applyDateFilter") boolean applyDateFilter,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @EntityGraph(attributePaths = "analysis")
    @Query("""
        SELECT f
        FROM Feedback f
        WHERE (
            :applyDateFilter = false
            OR (
                f.feedbackDate >= :startDate
                AND f.feedbackDate <= :endDate
            )
        )
        ORDER BY f.createdAt DESC
        """)
    Page<Feedback> findRecentFeedback(
            @Param("applyDateFilter") boolean applyDateFilter,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            Pageable pageable
    );
}