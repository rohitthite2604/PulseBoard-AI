package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;
import com.pulseboard.pulseboardbackend.dto.feedback.CreateFeedbackRequest;
import com.pulseboard.pulseboardbackend.dto.feedback.FeedbackResponse;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import com.pulseboard.pulseboardbackend.repository.FeedbackRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;
import com.pulseboard.pulseboardbackend.dto.feedback.*;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import com.pulseboard.pulseboardbackend.repository.specification.FeedbackSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;

    public FeedbackService(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    @Transactional
    public FeedbackResponse createFeedback(CreateFeedbackRequest request) {
        Feedback feedback = new Feedback();

        feedback.setFeedbackText(request.feedbackText());
        feedback.setSource(
                request.source() != null
                        ? request.source()
                        : FeedbackSource.OTHER
        );
        feedback.setCustomerIdentifier(request.customerIdentifier());
        feedback.setFeedbackDate(request.feedbackDate());

        Feedback saved = feedbackRepository.save(feedback);

        return new FeedbackResponse(
                saved.getId(),
                saved.getFeedbackText(),
                saved.getSource(),
                saved.getCustomerIdentifier(),
                saved.getFeedbackDate(),
                saved.getAnalysisStatus(),
                saved.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public PaginationResponse<FeedbackListResponse> getFeedback(
            int page,
            int size,
            String sentiment,
            String category,
            String urgency,
            AnalysisStatus analysisStatus,
            FeedbackSource source,
            String search,
            LocalDate startDate,
            LocalDate endDate
    ) {
        if (startDate != null && endDate != null
                && startDate.isAfter(endDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date cannot be after end date"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        var specification = FeedbackSpecification.withFilters(
                source,
                analysisStatus,
                sentiment,
                category,
                urgency,
                search,
                startDate,
                endDate
        );

        Page<Feedback> feedbackPage =
                feedbackRepository.findAll(specification, pageable);

        List<FeedbackListResponse> content = feedbackPage
                .getContent()
                .stream()
                .map(this::toListResponse)
                .toList();

        return new PaginationResponse<>(
                content,
                feedbackPage.getNumber(),
                feedbackPage.getSize(),
                feedbackPage.getTotalElements(),
                feedbackPage.getTotalPages(),
                feedbackPage.isLast()
        );
    }

    @Transactional(readOnly = true)
    public FeedbackDetailResponse getFeedbackById(Long id) {

        Feedback feedback = feedbackRepository.findWithAnalysisById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Feedback not found with id: " + id
                ));

        var analysis = feedback.getAnalysis();

        FeedbackAnalysisResponse analysisResponse = analysis == null
                ? null
                : new FeedbackAnalysisResponse(
                analysis.getSentiment(),
                analysis.getCategory(),
                analysis.getUrgency(),
                analysis.getSummary(),
                analysis.getAnalyzedAt()
        );

        FeedbackAnalysisMetadataResponse metadata =
                new FeedbackAnalysisMetadataResponse(
                        feedback.getAnalysisStatus(),
                        feedback.getAttemptCount(),
                        feedback.getLastAttemptAt(),
                        feedback.getLastError()
                );

        return new FeedbackDetailResponse(
                feedback.getId(),
                feedback.getFeedbackText(),
                feedback.getSource(),
                feedback.getCustomerIdentifier(),
                feedback.getFeedbackDate(),
                feedback.getCreatedAt(),
                analysisResponse,
                metadata
        );
    }

    private FeedbackListResponse toListResponse(Feedback feedback) {

        var analysis = feedback.getAnalysis();

        return new FeedbackListResponse(
                feedback.getId(),
                feedback.getFeedbackText(),
                feedback.getSource(),
                feedback.getFeedbackDate(),
                analysis != null ? analysis.getSentiment() : null,
                analysis != null ? analysis.getCategory() : null,
                analysis != null ? analysis.getUrgency() : null,
                feedback.getAnalysisStatus()
        );
    }
}