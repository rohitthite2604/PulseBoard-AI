package com.pulseboard.pulseboardbackend.dto.dashboard;

public record DashboardOverviewResponse(
        long totalFeedback,
        long analyzedFeedback,
        long pendingFeedback,
        long failedFeedback,
        long positiveFeedback,
        long neutralFeedback,
        long negativeFeedback,
        long totalRecurringPatterns,
        long totalRecommendations
) {}