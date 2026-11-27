package com.pulseboard.pulseboardbackend.dto.analysis;

import com.pulseboard.pulseboardbackend.common.enums.BatchAnalysisStatus;

public record BatchAnalysisResponse(
        int totalSelected,
        int processedCount,
        int successfulCount,
        int failedCount,
        int skippedCount,
        BatchAnalysisStatus status
) {
}