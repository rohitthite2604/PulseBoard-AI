package com.pulseboard.pulseboardbackend.dto.dashboard;

import java.util.List;

public record UrgencyDistributionResponse(
        List<DistributionItem> distribution
) {
    public record DistributionItem(
            String urgency,
            long count,
            double percentage
    ) {}
}