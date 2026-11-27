package com.pulseboard.pulseboardbackend.controller;

import com.pulseboard.pulseboardbackend.dto.feedback.PaginationResponse;
import com.pulseboard.pulseboardbackend.dto.pattern.RecommendationResponse;
import com.pulseboard.pulseboardbackend.service.PatternQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final PatternQueryService patternQueryService;

    @GetMapping
    public PaginationResponse<RecommendationResponse> getRecommendations(
            @RequestParam(required = false) String category,
            @PageableDefault(size = 10, sort = "createdAt",
                    direction = org.springframework.data.domain.Sort.Direction.DESC)
            Pageable pageable) {

        return patternQueryService.getRecommendations(
                category,
                pageable
        );
    }
}
