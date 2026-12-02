package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.BatchAnalysisStatus;
import com.pulseboard.pulseboardbackend.dto.analysis.BatchAnalysisResponse;
import com.pulseboard.pulseboardbackend.dto.analysis.RetryAnalysisResponse;
import com.pulseboard.pulseboardbackend.dto.analysis.FeedbackAnalysisProcessingResult;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import com.pulseboard.pulseboardbackend.entity.FeedbackAnalysis;
import com.pulseboard.pulseboardbackend.repository.FeedbackAnalysisRepository;
import com.pulseboard.pulseboardbackend.repository.FeedbackRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
public class FeedbackAnalysisManagementService {

    private final FeedbackRepository feedbackRepository;
    private final FeedbackAnalysisService feedbackAnalysisService;
    private final RecurringPatternService recurringPatternService;
    private final FeedbackAnalysisRepository feedbackAnalysisRepository;

    public FeedbackAnalysisManagementService(
            FeedbackRepository feedbackRepository,
            FeedbackAnalysisService feedbackAnalysisService,
            RecurringPatternService recurringPatternService, FeedbackAnalysisRepository feedbackAnalysisRepository
    ) {
        this.feedbackRepository = feedbackRepository;
        this.feedbackAnalysisService = feedbackAnalysisService;
        this.recurringPatternService = recurringPatternService;
        this.feedbackAnalysisRepository = feedbackAnalysisRepository;
    }


    public BatchAnalysisResponse processBatch(int batchSize) {

        var pendingFeedback = feedbackRepository
                .findByAnalysisStatusOrderByCreatedAtAsc(
                        AnalysisStatus.PENDING,
                        PageRequest.of(0, batchSize)
                );

        int totalSelected = pendingFeedback.getNumberOfElements();
        int successfulCount = 0;
        int failedCount = 0;

        Set<Long> successfulFeedbackIds = new HashSet<>();

        // Sequential processing is intentional for local Ollama.
        for (Feedback feedback : pendingFeedback.getContent()) {

            FeedbackAnalysisProcessingResult result =
                    feedbackAnalysisService.analyzeFeedback(feedback.getId());

            if (result.analysisStatus() == AnalysisStatus.COMPLETED) {
                successfulCount++;
                successfulFeedbackIds.add(result.feedbackId());

            } else if (result.analysisStatus() == AnalysisStatus.FAILED) {
                failedCount++;
            }
        }

        // Refresh only categories affected by successfully analyzed records.
        if (!successfulFeedbackIds.isEmpty()) {

            try {
                Set<String> affectedCategories =
                        feedbackAnalysisRepository
                                .findByFeedback_IdIn(successfulFeedbackIds)
                                .stream()
                                .map(FeedbackAnalysis::getCategory)
                                .filter(category -> category != null && !category.isBlank())
                                .collect(Collectors.toSet());

                if (!affectedCategories.isEmpty()) {
                    int refreshedCount =
                            recurringPatternService
                                    .refreshPatternsForCategories(affectedCategories);

                    log.info(
                            "Automatic pattern refresh completed. Affected categories: {}, refreshed patterns: {}",
                            affectedCategories,
                            refreshedCount
                    );
                }

            } catch (RuntimeException exception) {
                log.error(
                        "Automatic pattern refresh failed. Existing analysis results remain successful.",
                        exception
                );
            }
        }

        int processedCount = successfulCount + failedCount;

        BatchAnalysisStatus status;

        if (failedCount == 0) {
            status = BatchAnalysisStatus.COMPLETED;
        } else if (successfulCount == 0) {
            status = BatchAnalysisStatus.FAILED;
        } else {
            status = BatchAnalysisStatus.PARTIALLY_COMPLETED;
        }

        return new BatchAnalysisResponse(
                totalSelected,
                processedCount,
                successfulCount,
                failedCount,
                0,
                status
        );
    }



    public RetryAnalysisResponse retryFailedFeedback(Long feedbackId) {

        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Feedback not found with id: " + feedbackId
                ));

        if (feedback.getAnalysisStatus() != AnalysisStatus.FAILED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only failed feedback can be retried"
            );
        }

        FeedbackAnalysisProcessingResult result =
                feedbackAnalysisService.analyzeFeedback(feedbackId);

        if (result.analysisStatus() == AnalysisStatus.COMPLETED) {

            try {
                Set<String> affectedCategories =
                        feedbackAnalysisRepository
                                .findByFeedback_IdIn(
                                        Set.of(result.feedbackId())
                                )
                                .stream()
                                .map(FeedbackAnalysis::getCategory)
                                .filter(category -> category != null && !category.isBlank())
                                .collect(Collectors.toSet());

                if (!affectedCategories.isEmpty()) {
                    recurringPatternService
                            .refreshPatternsForCategories(affectedCategories);
                }

            } catch (RuntimeException exception) {
                log.error(
                        "Pattern refresh failed after retry for feedback ID: {}",
                        feedbackId,
                        exception
                );
            }
        }

        return new RetryAnalysisResponse(
                result.feedbackId(),
                result.analysisStatus(),
                result.attemptCount(),
                result.message(),
                result.lastError()
        );
    }
}