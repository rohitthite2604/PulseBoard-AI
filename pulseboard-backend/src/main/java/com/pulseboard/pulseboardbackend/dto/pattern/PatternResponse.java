package com.pulseboard.pulseboardbackend.dto.pattern;

import java.time.Instant;

public record PatternResponse(
        Long id,
        String category,
        String summary,
        long feedbackCount,
        Instant createdAt,
        Instant updatedAt
) {
}
