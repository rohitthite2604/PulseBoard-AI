package com.pulseboard.pulseboardbackend.dto.dashboard;

import java.util.List;

public record SentimentDistributionResponse(
        long totalAnalyzed,
        List<DistributionItem> distribution
) {
    public record DistributionItem(
            String sentiment,
            long count,
            double percentage
    ) {}
}