package com.pulseboard.pulseboardbackend.dto.feedback;

import java.time.Instant;

public record FeedbackAnalysisResponse(
        String sentiment,
        String category,
        String urgency,
        String summary,
        Instant analyzedAt
) {
}
