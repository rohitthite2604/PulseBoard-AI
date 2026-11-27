package com.pulseboard.pulseboardbackend.dto.pattern;

import java.time.LocalDate;

public record PatternFeedbackResponse(
        Long feedbackId,
        String feedbackText,
        String sentiment,
        String urgency,
        LocalDate feedbackDate
) {
}