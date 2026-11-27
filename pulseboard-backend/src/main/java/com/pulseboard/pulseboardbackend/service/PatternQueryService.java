package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.dto.feedback.PaginationResponse;
import com.pulseboard.pulseboardbackend.dto.pattern.*;
import com.pulseboard.pulseboardbackend.entity.*;
import com.pulseboard.pulseboardbackend.repository.FeedbackRecurringPatternRepository;
import com.pulseboard.pulseboardbackend.repository.RecommendationRepository;
import com.pulseboard.pulseboardbackend.repository.RecurringPatternRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PatternQueryService {

    private final RecurringPatternRepository recurringPatternRepository;
    private final FeedbackRecurringPatternRepository feedbackRecurringPatternRepository;
    private final RecommendationRepository recommendationRepository;

    public PaginationResponse<PatternResponse> getPatterns(
            String category,
            String search,
            Pageable pageable) {

        Page<RecurringPattern> patterns =
                recurringPatternRepository.searchPatterns(
                        normalizeFilter(category),
                        normalizeFilter(search),
                        pageable
                );

        Page<PatternResponse> responsePage = patterns.map(pattern ->
                new PatternResponse(
                        pattern.getId(),
                        pattern.getCategory(),
                        pattern.getSummary(),
                        feedbackRecurringPatternRepository
                                .countByRecurringPattern_Id(pattern.getId()),
                        pattern.getCreatedAt(),
                        pattern.getUpdatedAt()
                )
        );

        return toPaginationResponse(responsePage);
    }

    public PatternDetailResponse getPattern(Long patternId) {

        RecurringPattern pattern = findPattern(patternId);

        return new PatternDetailResponse(
                pattern.getId(),
                pattern.getCategory(),
                pattern.getSummary(),
                feedbackRecurringPatternRepository
                        .countByRecurringPattern_Id(patternId),
                pattern.getCreatedAt(),
                pattern.getUpdatedAt()
        );
    }

    public PaginationResponse<PatternFeedbackResponse> getPatternFeedback(
            Long patternId,
            Pageable pageable) {

        findPattern(patternId);

        Page<FeedbackRecurringPattern> relationships =
                feedbackRecurringPatternRepository
                        .findByRecurringPattern_Id(patternId, pageable);

        Page<PatternFeedbackResponse> responsePage =
                relationships.map(relationship -> {

                    Feedback feedback = relationship.getFeedback();
                    FeedbackAnalysis analysis = feedback.getAnalysis();

                    return new PatternFeedbackResponse(
                            feedback.getId(),
                            feedback.getFeedbackText(),
                            analysis.getSentiment(),
                            analysis.getUrgency(),
                            feedback.getFeedbackDate()
                    );
                });

        return toPaginationResponse(responsePage);
    }

    public PaginationResponse<RecommendationResponse> getRecommendations(
            String category,
            Pageable pageable) {

        Page<Recommendation> recommendations;

        if (category == null || category.isBlank()) {
            recommendations = recommendationRepository.findAllBy(pageable);
        } else {
            recommendations =
                    recommendationRepository
                            .findByRecurringPattern_CategoryIgnoreCase(
                                    category.trim(),
                                    pageable
                            );
        }

        Page<RecommendationResponse> responsePage =
                recommendations.map(this::toRecommendationResponse);

        return toPaginationResponse(responsePage);
    }

    public PatternRecommendationsResponse getPatternRecommendations(
            Long patternId) {

        findPattern(patternId);

        List<PatternRecommendationsResponse.PatternRecommendationItem>
                recommendationItems =
                recommendationRepository
                        .findByRecurringPattern_IdOrderByCreatedAtAsc(patternId)
                        .stream()
                        .map(recommendation ->
                                new PatternRecommendationsResponse
                                        .PatternRecommendationItem(
                                        recommendation.getId(),
                                        recommendation.getRecommendationText(),
                                        recommendation.getCreatedAt()
                                )
                        )
                        .toList();

        return new PatternRecommendationsResponse(
                patternId,
                recommendationItems
        );
    }

    private RecommendationResponse toRecommendationResponse(
            Recommendation recommendation) {

        RecurringPattern pattern = recommendation.getRecurringPattern();

        return new RecommendationResponse(
                recommendation.getId(),
                pattern.getId(),
                pattern.getCategory(),
                pattern.getSummary(),
                recommendation.getRecommendationText(),
                recommendation.getCreatedAt()
        );
    }

    private RecurringPattern findPattern(Long patternId) {

        return recurringPatternRepository.findById(patternId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Recurring pattern not found with ID: " + patternId
                ));
    }

    private String normalizeFilter(String value) {
        return value == null || value.isBlank() ? "" : value.trim();
    }

    private <T> PaginationResponse<T> toPaginationResponse(Page<T> page) {

        return new PaginationResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }
}
