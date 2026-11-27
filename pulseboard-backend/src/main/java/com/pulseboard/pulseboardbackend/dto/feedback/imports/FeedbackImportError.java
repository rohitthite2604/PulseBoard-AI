
package com.pulseboard.pulseboardbackend.dto.feedback.imports;

public record FeedbackImportError(
        long rowNumber,
        String message
) {
}
