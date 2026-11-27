package com.pulseboard.pulseboardbackend.controller;

import com.pulseboard.pulseboardbackend.dto.analysis.BatchAnalysisRequest;
import com.pulseboard.pulseboardbackend.dto.analysis.BatchAnalysisResponse;
import com.pulseboard.pulseboardbackend.service.FeedbackAnalysisManagementService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/analysis")
public class AnalysisController {

    private final FeedbackAnalysisManagementService analysisManagementService;

    public AnalysisController(
            FeedbackAnalysisManagementService analysisManagementService
    ) {
        this.analysisManagementService = analysisManagementService;
    }

    @PostMapping("/batch")
    public BatchAnalysisResponse processBatch(
            @Valid @RequestBody BatchAnalysisRequest request
    ) {
        return analysisManagementService.processBatch(request.batchSize());
    }
}