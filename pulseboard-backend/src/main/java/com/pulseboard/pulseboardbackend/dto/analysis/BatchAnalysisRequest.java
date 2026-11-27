package com.pulseboard.pulseboardbackend.dto.analysis;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record BatchAnalysisRequest(
        @NotNull(message = "Batch size is required")
        @Min(value = 1, message = "Batch size must be at least 1")
        @Max(value = 20, message = "Batch size cannot exceed 20")
        Integer batchSize
) {
}