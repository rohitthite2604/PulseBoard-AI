package com.pulseboard.pulseboardbackend.dto.pattern;

import java.time.Instant;

public record RecommendationResponse(
        Long id,
        Long patternId,
        String category,
        String patternSummary,
        String recommendationText,
        Instant createdAt
) {
}
