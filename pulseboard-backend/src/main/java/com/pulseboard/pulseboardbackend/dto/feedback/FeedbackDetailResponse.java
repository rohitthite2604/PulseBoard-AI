package com.pulseboard.pulseboardbackend.dto.feedback;

import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;

import java.time.Instant;
import java.time.LocalDate;

public record FeedbackDetailResponse(
        Long id,
        String feedbackText,
        FeedbackSource source,
        String customerIdentifier,
        LocalDate feedbackDate,
        Instant createdAt,
        FeedbackAnalysisResponse analysis,
        FeedbackAnalysisMetadataResponse analysisMetadata
) {
}
