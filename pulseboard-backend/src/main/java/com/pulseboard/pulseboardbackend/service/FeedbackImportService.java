package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;
import com.pulseboard.pulseboardbackend.dto.feedback.imports.FeedbackImportError;
import com.pulseboard.pulseboardbackend.dto.feedback.imports.FeedbackImportResponse;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import com.pulseboard.pulseboardbackend.repository.FeedbackRepository;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class FeedbackImportService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;
    private static final int MAX_RECORDS = 1000;

    private static final Set<String> EXPECTED_HEADERS = Set.of(
            "feedbackText",
            "source",
            "customerIdentifier",
            "feedbackDate"
    );

    private final FeedbackRepository feedbackRepository;

    public FeedbackImportService(
            FeedbackRepository feedbackRepository
    ) {
        this.feedbackRepository = feedbackRepository;
    }

    @Transactional
    public FeedbackImportResponse importFeedback(MultipartFile file) {

        validateFile(file);

        List<Feedback> validFeedback = new ArrayList<>();
        List<FeedbackImportError> errors = new ArrayList<>();

        try {
            String csvContent = new String(
                    file.getBytes(),
                    StandardCharsets.UTF_8
            );

            // Remove UTF-8 BOM if present.
            if (!csvContent.isEmpty() && csvContent.charAt(0) == '\uFEFF') {
                csvContent = csvContent.substring(1);
            }

            CSVFormat format = CSVFormat.DEFAULT.builder()
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .setIgnoreEmptyLines(true)
                    .setTrim(true)
                    .get();

            try (CSVParser parser = CSVParser.parse(
                    new StringReader(csvContent),
                    format
            )) {

                validateHeaders(parser.getHeaderMap().keySet());

                int totalRows = 0;

                for (CSVRecord record : parser) {

                    totalRows++;

                    if (totalRows > MAX_RECORDS) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "CSV cannot contain more than 1000 data rows"
                        );
                    }

                    long rowNumber = record.getRecordNumber() + 1;

                    try {
                        Feedback feedback = parseRecord(record);
                        validFeedback.add(feedback);

                    } catch (IllegalArgumentException ex) {
                        errors.add(
                                new FeedbackImportError(
                                        rowNumber,
                                        ex.getMessage()
                                )
                        );
                    }
                }

                if (!validFeedback.isEmpty()) {
                    feedbackRepository.saveAll(validFeedback);
                }

                return new FeedbackImportResponse(
                        totalRows,
                        validFeedback.size(),
                        errors.size(),
                        errors
                );
            }

        } catch (ResponseStatusException ex) {
            throw ex;

        } catch (IOException | IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unable to parse CSV file. Please check its format."
            );
        }
    }

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please upload a non-empty CSV file"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "CSV file size cannot exceed 5 MB"
            );
        }

        String filename = file.getOriginalFilename();

        if (filename == null ||
                !filename.toLowerCase(Locale.ROOT).endsWith(".csv")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only CSV files are supported"
            );
        }
    }

    private void validateHeaders(Set<String> actualHeaders) {

        if (!actualHeaders.equals(EXPECTED_HEADERS)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "CSV must contain exactly these headers: " +
                            "feedbackText, source, customerIdentifier, feedbackDate"
            );
        }
    }

    private Feedback parseRecord(CSVRecord record) {

        String feedbackText = record.get("feedbackText");

        if (feedbackText == null || feedbackText.isBlank()) {
            throw new IllegalArgumentException(
                    "Feedback text is required"
            );
        }

        FeedbackSource source = parseSource(record.get("source"));

        String customerIdentifier =
                emptyToNull(record.get("customerIdentifier"));

        LocalDate feedbackDate =
                parseFeedbackDate(record.get("feedbackDate"));

        Feedback feedback = new Feedback();

        feedback.setFeedbackText(feedbackText);
        feedback.setSource(source);
        feedback.setCustomerIdentifier(customerIdentifier);
        feedback.setFeedbackDate(feedbackDate);
        feedback.setAnalysisStatus(AnalysisStatus.PENDING);

        return feedback;
    }

    private FeedbackSource parseSource(String value) {

        if (value == null || value.isBlank()) {
            return FeedbackSource.OTHER;
        }

        try {
            return FeedbackSource.valueOf(
                    value.trim().toUpperCase(Locale.ROOT)
            );
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(
                    "Invalid source. Allowed values: SUPPORT, SURVEY, REVIEW, EMAIL, OTHER"
            );
        }
    }

    private LocalDate parseFeedbackDate(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        try {
            return LocalDate.parse(value.trim());
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException(
                    "Invalid feedbackDate. Expected format: yyyy-MM-dd"
            );
        }
    }

    private String emptyToNull(String value) {
        return value == null || value.isBlank()
                ? null
                : value.trim();
    }
}
