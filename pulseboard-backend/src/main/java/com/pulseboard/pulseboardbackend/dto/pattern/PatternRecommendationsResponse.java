package com.pulseboard.pulseboardbackend.dto.pattern;

import java.util.List;

public record PatternRecommendationsResponse(
        Long patternId,
        List<PatternRecommendationItem> recommendations
) {

    public record PatternRecommendationItem(
            Long id,
            String recommendationText,
            java.time.Instant createdAt
    ) {
    }
}
