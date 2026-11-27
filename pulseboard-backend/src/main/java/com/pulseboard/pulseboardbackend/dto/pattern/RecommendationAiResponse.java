package com.pulseboard.pulseboardbackend.dto.pattern;

import java.util.List;

public record RecommendationAiResponse(
        List<String> recommendations
) {
}
