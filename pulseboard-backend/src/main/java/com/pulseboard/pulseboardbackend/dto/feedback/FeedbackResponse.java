package com.pulseboard.pulseboardbackend.dto.feedback;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;
import java.time.Instant;
import java.time.LocalDate;

public record FeedbackResponse(
        Long id,
        String feedbackText,
        FeedbackSource source,
        String customerIdentifier,
        LocalDate feedbackDate,
        AnalysisStatus analysisStatus,
        Instant createdAt
) {
}