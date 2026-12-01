package com.pulseboard.pulseboardbackend.dto.dashboard;

import java.time.LocalDate;
import java.util.List;

public record RecentFeedbackResponse(
        List<FeedbackItem> content
) {
    public record FeedbackItem(
            Long feedbackId,
            String feedbackText,
            String sentiment,
            String category,
            String urgency,
            LocalDate feedbackDate
    ) {}
}