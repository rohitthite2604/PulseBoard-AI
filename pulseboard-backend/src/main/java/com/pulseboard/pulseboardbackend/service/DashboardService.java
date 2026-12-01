package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.dto.dashboard.*;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import com.pulseboard.pulseboardbackend.repository.FeedbackAnalysisRepository;
import com.pulseboard.pulseboardbackend.repository.FeedbackRepository;
import com.pulseboard.pulseboardbackend.repository.RecurringPatternRepository;
import com.pulseboard.pulseboardbackend.repository.RecommendationRepository;
import com.pulseboard.pulseboardbackend.repository.projection.DistributionProjection;
import com.pulseboard.pulseboardbackend.repository.projection.DashboardOverviewProjection;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final FeedbackRepository feedbackRepository;
    private final FeedbackAnalysisRepository feedbackAnalysisRepository;
    private final RecurringPatternRepository recurringPatternRepository;
    private final RecommendationRepository recommendationRepository;

    public DashboardOverviewResponse getOverview(
            LocalDate startDate,
            LocalDate endDate
    ) {
        boolean applyDateFilter = validateDateRange(startDate, endDate);

        DashboardOverviewProjection result =
                feedbackRepository.getDashboardOverview(
                        AnalysisStatus.COMPLETED,
                        AnalysisStatus.PENDING,
                        AnalysisStatus.FAILED,
                        applyDateFilter,
                        startDate,
                        endDate
                );

        return new DashboardOverviewResponse(
                result.getTotalFeedback(),
                result.getAnalyzedFeedback(),
                result.getPendingFeedback(),
                result.getFailedFeedback(),
                result.getPositiveFeedback(),
                result.getNeutralFeedback(),
                result.getNegativeFeedback(),
                recurringPatternRepository.count(),
                recommendationRepository.count()
        );
    }

    public SentimentDistributionResponse getSentimentDistribution(
            LocalDate startDate,
            LocalDate endDate
    ) {
        boolean applyDateFilter = validateDateRange(startDate, endDate);

        List<DistributionProjection> results =
                feedbackAnalysisRepository.getSentimentDistribution(
                        AnalysisStatus.COMPLETED,
                        applyDateFilter,
                        startDate,
                        endDate
                );

        long total = results.stream()
                .mapToLong(DistributionProjection::getCount)
                .sum();

        List<SentimentDistributionResponse.DistributionItem> distribution =
                results.stream()
                        .map(item ->
                                new SentimentDistributionResponse.DistributionItem(
                                        item.getLabel(),
                                        item.getCount(),
                                        calculatePercentage(item.getCount(), total)
                                )
                        )
                        .toList();

        return new SentimentDistributionResponse(total, distribution);
    }

    public CategoryDistributionResponse getCategoryDistribution(
            LocalDate startDate,
            LocalDate endDate
    ) {
        boolean applyDateFilter = validateDateRange(startDate, endDate);

        List<DistributionProjection> results =
                feedbackAnalysisRepository.getCategoryDistribution(
                        AnalysisStatus.COMPLETED,
                        applyDateFilter,
                        startDate,
                        endDate,
                        PageRequest.of(0, 10)
                );

        List<CategoryDistributionResponse.DistributionItem> distribution =
                results.stream()
                        .map(item ->
                                new CategoryDistributionResponse.DistributionItem(
                                        item.getLabel(),
                                        item.getCount()
                                )
                        )
                        .toList();

        return new CategoryDistributionResponse(distribution);
    }

    public UrgencyDistributionResponse getUrgencyDistribution(
            LocalDate startDate,
            LocalDate endDate
    ) {
        boolean applyDateFilter = validateDateRange(startDate, endDate);

        List<DistributionProjection> results =
                feedbackAnalysisRepository.getUrgencyDistribution(
                        AnalysisStatus.COMPLETED,
                        applyDateFilter,
                        startDate,
                        endDate
                );

        long total = results.stream()
                .mapToLong(DistributionProjection::getCount)
                .sum();

        List<UrgencyDistributionResponse.DistributionItem> distribution =
                results.stream()
                        .map(item ->
                                new UrgencyDistributionResponse.DistributionItem(
                                        item.getLabel(),
                                        item.getCount(),
                                        calculatePercentage(item.getCount(), total)
                                )
                        )
                        .toList();

        return new UrgencyDistributionResponse(distribution);
    }

    public RecentFeedbackResponse getRecentFeedback(
            LocalDate startDate,
            LocalDate endDate
    ) {
        boolean applyDateFilter = validateDateRange(startDate, endDate);

        List<Feedback> feedbackList =
                feedbackRepository.findRecentFeedback(
                        applyDateFilter,
                        startDate,
                        endDate,
                        PageRequest.of(0, 5)
                ).getContent();

        List<RecentFeedbackResponse.FeedbackItem> content =
                feedbackList.stream()
                        .map(this::mapRecentFeedback)
                        .toList();

        return new RecentFeedbackResponse(content);
    }

    private RecentFeedbackResponse.FeedbackItem mapRecentFeedback(
            Feedback feedback
    ) {
        if (feedback.getAnalysis() == null ||
                feedback.getAnalysisStatus() != AnalysisStatus.COMPLETED) {

            return new RecentFeedbackResponse.FeedbackItem(
                    feedback.getId(),
                    feedback.getFeedbackText(),
                    null,
                    null,
                    null,
                    feedback.getFeedbackDate()
            );
        }

        return new RecentFeedbackResponse.FeedbackItem(
                feedback.getId(),
                feedback.getFeedbackText(),
                feedback.getAnalysis().getSentiment(),
                feedback.getAnalysis().getCategory(),
                feedback.getAnalysis().getUrgency(),
                feedback.getFeedbackDate()
        );
    }

    private double calculatePercentage(long count, long total) {
        if (total == 0) {
            return 0.0;
        }

        return Math.round((count * 1000.0) / total) / 10.0;
    }

    private boolean validateDateRange(
            LocalDate startDate,
            LocalDate endDate
    ) {
        if ((startDate == null) != (endDate == null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Both startDate and endDate must be provided together"
            );
        }

        if (startDate != null && startDate.isAfter(endDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "startDate must not be after endDate"
            );
        }

        return startDate != null;
    }
}
