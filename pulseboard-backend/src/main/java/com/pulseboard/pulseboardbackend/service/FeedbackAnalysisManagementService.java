package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.BatchAnalysisStatus;
import com.pulseboard.pulseboardbackend.dto.analysis.BatchAnalysisResponse;
import com.pulseboard.pulseboardbackend.dto.analysis.RetryAnalysisResponse;
import com.pulseboard.pulseboardbackend.dto.analysis.FeedbackAnalysisProcessingResult;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import com.pulseboard.pulseboardbackend.repository.FeedbackRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@Service
public class FeedbackAnalysisManagementService {

    private final FeedbackRepository feedbackRepository;
    private final FeedbackAnalysisService feedbackAnalysisService;
    private final RecurringPatternService recurringPatternService;

    public FeedbackAnalysisManagementService(
            FeedbackRepository feedbackRepository,
            FeedbackAnalysisService feedbackAnalysisService,
            RecurringPatternService recurringPatternService
    ) {
        this.feedbackRepository = feedbackRepository;
        this.feedbackAnalysisService = feedbackAnalysisService;
        this.recurringPatternService = recurringPatternService;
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

        // Sequential processing is intentional for local Ollama.
        for (Feedback feedback : pendingFeedback.getContent()) {

            FeedbackAnalysisProcessingResult result =
                    feedbackAnalysisService.analyzeFeedback(feedback.getId());

            if (result.analysisStatus() == AnalysisStatus.COMPLETED) {
                successfulCount++;
            } else if (result.analysisStatus() == AnalysisStatus.FAILED) {
                failedCount++;
            }
        }

        if (successfulCount > 0) {
            refreshPatternsSafely();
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
            refreshPatternsSafely();
        }

        return new RetryAnalysisResponse(
                result.feedbackId(),
                result.analysisStatus(),
                result.attemptCount(),
                result.message(),
                result.lastError()
        );
    }

    private void refreshPatternsSafely() {
        try {
            int refreshedCount = recurringPatternService.refreshPatterns();

            log.info(
                    "Automatic pattern refresh completed. Refreshed patterns: {}",
                    refreshedCount
            );

        } catch (RuntimeException exception) {
            log.error(
                    "Automatic pattern refresh failed. Existing analysis results remain successful.",
                    exception
            );
        }
    }
}