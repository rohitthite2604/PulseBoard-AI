
package com.pulseboard.pulseboardbackend.dto.feedback.imports;

import java.util.List;

public record FeedbackImportResponse(
        int totalRows,
        int successfulRows,
        int failedRows,
        List<FeedbackImportError> errors
) {
}
