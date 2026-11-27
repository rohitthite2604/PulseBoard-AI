package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.dto.analysis.FeedbackAnalysisAiResponse;
import com.pulseboard.pulseboardbackend.dto.analysis.FeedbackAnalysisProcessingResult;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import com.pulseboard.pulseboardbackend.entity.FeedbackAnalysis;
import com.pulseboard.pulseboardbackend.repository.FeedbackAnalysisRepository;
import com.pulseboard.pulseboardbackend.repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.ai.chat.client.ChatClient;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class FeedbackAnalysisService {

    private static final int MAX_CATEGORY_LENGTH = 30;
    private static final int MAX_SUMMARY_LENGTH = 500;
    private static final int MAX_ERROR_LENGTH = 1000;
    private static final int MAX_EXISTING_CATEGORIES = 50;

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;
    private final FeedbackRepository feedbackRepository;
    private final FeedbackAnalysisRepository feedbackAnalysisRepository;

    @Value("classpath:prompts/feedback-analysis-system.st")
    private Resource systemPromptResource;

    public FeedbackAnalysisService(
            ChatClient chatClient,
            ObjectMapper objectMapper,
            FeedbackRepository feedbackRepository,
            FeedbackAnalysisRepository feedbackAnalysisRepository
    ) {
        this.chatClient = chatClient;
        this.objectMapper = objectMapper;
        this.feedbackRepository = feedbackRepository;
        this.feedbackAnalysisRepository = feedbackAnalysisRepository;
    }

    @Transactional
    public FeedbackAnalysisProcessingResult analyzeFeedback(Long feedbackId) {

        Feedback feedback = feedbackRepository.findWithAnalysisById(feedbackId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Feedback not found with id: " + feedbackId
                ));

        if (feedback.getAnalysisStatus() == AnalysisStatus.COMPLETED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Feedback has already been analyzed"
            );
        }

        feedback.setAttemptCount(feedback.getAttemptCount() + 1);
        feedback.setLastAttemptAt(Instant.now());
        feedback.setLastError(null);

        feedbackRepository.save(feedback);

        List<String> existingCategories =
                feedbackAnalysisRepository.findDistinctCategories()
                        .stream()
                        .limit(MAX_EXISTING_CATEGORIES)
                        .toList();

        FeedbackAnalysisAiResponse aiResponse;

        try {
            aiResponse = generateAnalysis(feedback, existingCategories);
            validateResponse(aiResponse);

        } catch (Exception exception) {

            String errorMessage = getSafeErrorMessage(exception);

            feedback.setAnalysisStatus(AnalysisStatus.FAILED);
            feedback.setLastError(errorMessage);

            feedbackRepository.save(feedback);

            return new FeedbackAnalysisProcessingResult(
                    feedback.getId(),
                    feedback.getAnalysisStatus(),
                    feedback.getAttemptCount(),
                    "Feedback analysis failed",
                    errorMessage
            );
        }

// Continue with category normalization and database persistence here,
// outside the catch block, using the existingCategories variable.

// Database persistence is deliberately outside the AI exception handler.
        String normalizedCategory = normalizeCategory(
                aiResponse.category(),
                existingCategories
        );

        FeedbackAnalysis analysis = feedback.getAnalysis();

        if (analysis == null) {
            analysis = new FeedbackAnalysis();
            analysis.setFeedback(feedback);
        }

        analysis.setSentiment(
                aiResponse.sentiment().trim().toUpperCase(Locale.ROOT)
        );
        analysis.setCategory(normalizedCategory);
        analysis.setUrgency(
                aiResponse.urgency().trim().toUpperCase(Locale.ROOT)
        );
        analysis.setSummary(aiResponse.summary().trim());
        analysis.setAnalyzedAt(Instant.now());

        feedbackAnalysisRepository.save(analysis);

        feedback.setAnalysisStatus(AnalysisStatus.COMPLETED);
        feedback.setLastError(null);

        feedbackRepository.save(feedback);

        return new FeedbackAnalysisProcessingResult(
                feedback.getId(),
                feedback.getAnalysisStatus(),
                feedback.getAttemptCount(),
                "Feedback analyzed successfully",
                null
        );
    }

    private FeedbackAnalysisAiResponse generateAnalysis(
            Feedback feedback,
            List<String> existingCategories
    ) throws IOException {

        String systemPrompt = loadSystemPrompt();

        String categoryContext = existingCategories.isEmpty()
                ? "None"
                : String.join(", ", existingCategories);

        systemPrompt = systemPrompt.replace(
                "{existingCategories}",
                categoryContext
        );

        String userPrompt = """
                Analyze the following customer feedback.

                Feedback source: %s

                Customer feedback:
                <feedback>
                %s
                </feedback>

                Return the required JSON object only.
                """.formatted(
                feedback.getSource(),
                feedback.getFeedbackText()
        );

        String aiOutput = chatClient.prompt()
                .system(systemPrompt)
                .user(userPrompt)
                .call()
                .content();

        if (aiOutput == null || aiOutput.isBlank()) {
            throw new IllegalArgumentException(
                    "The AI model returned an empty response"
            );
        }

        String json = extractJson(aiOutput);

        return objectMapper.readValue(
                json,
                FeedbackAnalysisAiResponse.class
        );
    }

    private String loadSystemPrompt() throws IOException {
        try (var inputStream = systemPromptResource.getInputStream()) {
            return new String(
                    inputStream.readAllBytes(),
                    StandardCharsets.UTF_8
            );
        }
    }

    private String extractJson(String output) {

        String json = output.trim();

        // Defensive handling if the local model adds Markdown fences.
        if (json.startsWith("```json")) {
            json = json.substring(7).trim();
        } else if (json.startsWith("```")) {
            json = json.substring(3).trim();
        }

        if (json.endsWith("```")) {
            json = json.substring(0, json.length() - 3).trim();
        }

        return json;
    }

    private void validateResponse(FeedbackAnalysisAiResponse response) {

        if (response == null) {
            throw new IllegalArgumentException(
                    "The AI response could not be parsed"
            );
        }

        String sentiment = normalizeEnumValue(response.sentiment());
        String urgency = normalizeEnumValue(response.urgency());

        if (!List.of("POSITIVE", "NEGATIVE", "NEUTRAL")
                .contains(sentiment)) {
            throw new IllegalArgumentException(
                    "AI returned an invalid sentiment: " + response.sentiment()
            );
        }

        if (!List.of("LOW", "MEDIUM", "HIGH").contains(urgency)) {
            throw new IllegalArgumentException(
                    "AI returned an invalid urgency: " + response.urgency()
            );
        }

        if (response.category() == null
                || response.category().isBlank()) {
            throw new IllegalArgumentException(
                    "AI returned an empty category"
            );
        }

        String category = normalizeCategoryWhitespace(response.category());

        if (category.length() > MAX_CATEGORY_LENGTH) {
            throw new IllegalArgumentException(
                    "AI category exceeds the maximum length of "
                            + MAX_CATEGORY_LENGTH + " characters"
            );
        }

        if (response.summary() == null
                || response.summary().isBlank()) {
            throw new IllegalArgumentException(
                    "AI returned an empty summary"
            );
        }

        if (response.summary().trim().length() > MAX_SUMMARY_LENGTH) {
            throw new IllegalArgumentException(
                    "AI summary exceeds the maximum length of "
                            + MAX_SUMMARY_LENGTH + " characters"
            );
        }
    }

    private String normalizeEnumValue(String value) {

        if (value == null || value.isBlank()) {
            return "";
        }

        return value.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeCategory(
            String generatedCategory,
            List<String> existingCategories
    ) {

        String normalized = normalizeCategoryWhitespace(generatedCategory);

        return existingCategories.stream()
                .filter(existing -> existing.equalsIgnoreCase(normalized))
                .findFirst()
                .orElse(normalized);
    }

    private String normalizeCategoryWhitespace(String category) {
        return category.trim().replaceAll("\\s+", " ");
    }

    private String getSafeErrorMessage(Exception exception) {

        String message = exception.getMessage();

        if (message == null || message.isBlank()) {
            message = "AI analysis failed. Please try again.";
        }

        if (message.length() > MAX_ERROR_LENGTH) {
            message = message.substring(0, MAX_ERROR_LENGTH);
        }

        return message;
    }
}