package com.pulseboard.pulseboardbackend.dto.feedback;

import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record CreateFeedbackRequest(
        @NotBlank(message = "Feedback text is required")
        String feedbackText,

        FeedbackSource source,

        String customerIdentifier,

        LocalDate feedbackDate
) {
}