package com.pulseboard.pulseboardbackend.controller;

import com.pulseboard.pulseboardbackend.dto.dashboard.*;
import com.pulseboard.pulseboardbackend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/overview")
    public DashboardOverviewResponse getOverview(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {
        return dashboardService.getOverview(startDate, endDate);
    }

    @GetMapping("/sentiment-distribution")
    public SentimentDistributionResponse getSentimentDistribution(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {
        return dashboardService.getSentimentDistribution(startDate, endDate);
    }

    @GetMapping("/category-distribution")
    public CategoryDistributionResponse getCategoryDistribution(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {
        return dashboardService.getCategoryDistribution(startDate, endDate);
    }

    @GetMapping("/urgency-distribution")
    public UrgencyDistributionResponse getUrgencyDistribution(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {
        return dashboardService.getUrgencyDistribution(startDate, endDate);
    }

    @GetMapping("/recent-feedback")
    public RecentFeedbackResponse getRecentFeedback(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {
        return dashboardService.getRecentFeedback(startDate, endDate);
    }
}
