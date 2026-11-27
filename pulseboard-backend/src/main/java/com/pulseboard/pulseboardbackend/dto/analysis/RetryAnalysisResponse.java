package com.pulseboard.pulseboardbackend.dto.analysis;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;

public record RetryAnalysisResponse(
        Long feedbackId,
        AnalysisStatus analysisStatus,
        int attemptCount,
        String message,
        String lastError
) {
}