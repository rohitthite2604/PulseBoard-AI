package com.pulseboard.pulseboardbackend.controller;

import com.pulseboard.pulseboardbackend.dto.feedback.PaginationResponse;
import com.pulseboard.pulseboardbackend.dto.pattern.PatternDetailResponse;
import com.pulseboard.pulseboardbackend.dto.pattern.PatternFeedbackResponse;
import com.pulseboard.pulseboardbackend.dto.pattern.PatternRecommendationsResponse;
import com.pulseboard.pulseboardbackend.dto.pattern.PatternResponse;
import com.pulseboard.pulseboardbackend.service.PatternQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/patterns")
@RequiredArgsConstructor
public class PatternController {

    private final PatternQueryService patternQueryService;

    @GetMapping
    public PaginationResponse<PatternResponse> getPatterns(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10)
            Pageable pageable) {

        return patternQueryService.getPatterns(
                category,
                search,
                pageable
        );
    }

    @GetMapping("/{patternId}")
    public PatternDetailResponse getPattern(
            @PathVariable Long patternId) {

        return patternQueryService.getPattern(patternId);
    }

    @GetMapping("/{patternId}/feedback")
    public PaginationResponse<PatternFeedbackResponse> getPatternFeedback(
            @PathVariable Long patternId,
            @PageableDefault(size = 10)
            Pageable pageable) {

        return patternQueryService.getPatternFeedback(
                patternId,
                pageable
        );
    }

    @GetMapping("/{patternId}/recommendations")
    public PatternRecommendationsResponse getPatternRecommendations(
            @PathVariable Long patternId) {

        return patternQueryService.getPatternRecommendations(patternId);
    }
}
