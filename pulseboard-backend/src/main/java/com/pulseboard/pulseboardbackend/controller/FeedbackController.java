package com.pulseboard.pulseboardbackend.controller;

import com.pulseboard.pulseboardbackend.dto.feedback.CreateFeedbackRequest;
import com.pulseboard.pulseboardbackend.dto.feedback.FeedbackResponse;
import com.pulseboard.pulseboardbackend.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;
import com.pulseboard.pulseboardbackend.dto.feedback.FeedbackDetailResponse;
import com.pulseboard.pulseboardbackend.dto.feedback.FeedbackListResponse;
import com.pulseboard.pulseboardbackend.dto.feedback.PaginationResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.validation.annotation.Validated;
import com.pulseboard.pulseboardbackend.dto.feedback.imports.FeedbackImportResponse;
import com.pulseboard.pulseboardbackend.service.FeedbackImportService;
import org.springframework.web.multipart.MultipartFile;
import com.pulseboard.pulseboardbackend.dto.analysis.RetryAnalysisResponse;
import com.pulseboard.pulseboardbackend.service.FeedbackAnalysisManagementService;

import java.time.LocalDate;

@Validated
@RestController
@RequestMapping("/api/v1/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;
    private final FeedbackImportService feedbackImportService;
    private final FeedbackAnalysisManagementService analysisManagementService;

    public FeedbackController(FeedbackService feedbackService, FeedbackImportService feedbackImportService, FeedbackAnalysisManagementService analysisManagementService) {
        this.feedbackService = feedbackService;
        this.feedbackImportService = feedbackImportService;
        this.analysisManagementService = analysisManagementService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FeedbackResponse createFeedback(
            @Valid @RequestBody CreateFeedbackRequest request
    ) {
        return feedbackService.createFeedback(request);
    }

    @GetMapping
    public PaginationResponse<FeedbackListResponse> getFeedback(
            @RequestParam(defaultValue = "0")
            @Min(0) int page,

            @RequestParam(defaultValue = "10")
            @Min(1) @Max(100) int size,

            @RequestParam(required = false) String sentiment,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String urgency,
            @RequestParam(required = false) AnalysisStatus analysisStatus,
            @RequestParam(required = false) FeedbackSource source,
            @RequestParam(required = false) String search,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {
        return feedbackService.getFeedback(
                page, size, sentiment, category, urgency,
                analysisStatus, source, search, startDate, endDate
        );
    }

    @GetMapping("/{feedbackId}")
    public FeedbackDetailResponse getFeedbackById(
            @PathVariable Long feedbackId
    ) {
        return feedbackService.getFeedbackById(feedbackId);
    }

    @PostMapping(
            value = "/import",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public FeedbackImportResponse importFeedback(
            @RequestParam("file") MultipartFile file
    ) {
        return feedbackImportService.importFeedback(file);
    }

    @PostMapping("/{feedbackId}/retry-analysis")
    public RetryAnalysisResponse retryAnalysis(
            @PathVariable Long feedbackId
    ) {
        return analysisManagementService.retryFailedFeedback(feedbackId);
    }
}