package com.pulseboard.pulseboardbackend.dto.dashboard;

import java.util.List;

public record CategoryDistributionResponse(
        List<DistributionItem> distribution
) {
    public record DistributionItem(
            String category,
            long count
    ) {}
}