package com.pulseboard.pulseboardbackend.dto.feedback;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;

import java.time.LocalDate;

public record FeedbackListResponse(
        Long id,
        String feedbackText,
        FeedbackSource source,
        LocalDate feedbackDate,
        String sentiment,
        String category,
        String urgency,
        AnalysisStatus analysisStatus
) {
}
