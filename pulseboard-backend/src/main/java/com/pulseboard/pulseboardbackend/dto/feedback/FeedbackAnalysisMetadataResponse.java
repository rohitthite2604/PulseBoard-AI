package com.pulseboard.pulseboardbackend.dto.feedback;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;

import java.time.Instant;

public record FeedbackAnalysisMetadataResponse(
        AnalysisStatus status,
        Integer attemptCount,
        Instant lastAttemptAt,
        String lastError
) {
}
