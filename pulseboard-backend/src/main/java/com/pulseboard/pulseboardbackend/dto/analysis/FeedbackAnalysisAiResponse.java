package com.pulseboard.pulseboardbackend.dto.analysis;

public record FeedbackAnalysisAiResponse(
        String sentiment,
        String category,
        String urgency,
        String summary
) {
}