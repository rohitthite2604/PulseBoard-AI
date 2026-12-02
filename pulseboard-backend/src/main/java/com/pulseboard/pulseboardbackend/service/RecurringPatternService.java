package com.pulseboard.pulseboardbackend.service;

import com.pulseboard.pulseboardbackend.dto.pattern.RecommendationAiResponse;
import com.pulseboard.pulseboardbackend.entity.Recommendation;
import com.pulseboard.pulseboardbackend.repository.RecommendationRepository;
import tools.jackson.core.JacksonException;
import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.dto.pattern.PatternSummaryAiResponse;
import com.pulseboard.pulseboardbackend.entity.FeedbackAnalysis;
import com.pulseboard.pulseboardbackend.entity.FeedbackRecurringPattern;
import com.pulseboard.pulseboardbackend.entity.RecurringPattern;
import com.pulseboard.pulseboardbackend.repository.FeedbackAnalysisRepository;
import com.pulseboard.pulseboardbackend.repository.FeedbackRecurringPatternRepository;
import com.pulseboard.pulseboardbackend.repository.RecurringPatternRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StreamUtils;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecurringPatternService {

    private static final int MINIMUM_FEEDBACK_COUNT = 3;
    private static final int MAX_FEEDBACK_EXAMPLES = 20;

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;

    private final FeedbackAnalysisRepository feedbackAnalysisRepository;
    private final RecurringPatternRepository recurringPatternRepository;
    private final FeedbackRecurringPatternRepository feedbackRecurringPatternRepository;
    private final RecommendationRepository recommendationRepository;

    @Transactional
    public int refreshPatterns() {

        // 1. Retrieve all distinct categories with persisted analyses.
        List<String> categories =
                feedbackAnalysisRepository.findDistinctCategories();

        // Preserve category order for predictable processing.
        Map<String, List<FeedbackAnalysis>> groupedAnalyses =
                new LinkedHashMap<>();

        // 2. Group completed analyses by category.
        for (String category : categories) {

            List<FeedbackAnalysis> analyses =
                    feedbackAnalysisRepository
                            .findByCategoryIgnoreCaseOrderByAnalyzedAtDesc(category);

            List<FeedbackAnalysis> completedAnalyses = analyses.stream()
                    .filter(analysis ->
                            analysis.getFeedback().getAnalysisStatus()
                                    == AnalysisStatus.COMPLETED)
                    .toList();

            if (completedAnalyses.size() >= MINIMUM_FEEDBACK_COUNT) {
                groupedAnalyses.put(category, completedAnalyses);
            }
        }

        // 3. Generate and validate all summaries before database changes.
        List<GeneratedPattern> generatedPatterns = new ArrayList<>();

        for (Map.Entry<String, List<FeedbackAnalysis>> entry
                : groupedAnalyses.entrySet()) {

            String category = entry.getKey();
            List<FeedbackAnalysis> analyses = entry.getValue();

            List<FeedbackAnalysis> examples = analyses.stream()
                    .limit(MAX_FEEDBACK_EXAMPLES)
                    .toList();

            String summary = generateSummary(category, examples);

            List<String> recommendations = generateRecommendations(
                    category,
                    summary,
                    analyses
            );

            generatedPatterns.add(
                    new GeneratedPattern(category, summary, analyses, recommendations)
            );
        }

        // 4. Synchronize patterns, recommendations and feedback relationships.
        // All AI outputs have already been generated and validated.

        List<RecurringPattern> existingPatterns =
                recurringPatternRepository.findAll();

        List<FeedbackRecurringPattern> relationships =
                new ArrayList<>();

        List<String> generatedCategories = generatedPatterns.stream()
                .map(pattern -> pattern.category().toLowerCase(java.util.Locale.ROOT))
                .toList();

        // Clear old feedback relationships before removing obsolete patterns.
        feedbackRecurringPatternRepository.deleteAllInBatch();

        // 5. Remove patterns that no longer meet the minimum threshold.
        for (RecurringPattern existingPattern : existingPatterns) {

            boolean stillEligible = generatedCategories.contains(
                    existingPattern.getCategory().toLowerCase(
                            java.util.Locale.ROOT
                    )
            );

            if (!stillEligible) {
                recommendationRepository.deleteByRecurringPatternId(
                        existingPattern.getId()
                );

                recurringPatternRepository.delete(existingPattern);
            }
        }

        // 6. Update eligible patterns and replace their recommendations.
        for (GeneratedPattern generated : generatedPatterns) {

            RecurringPattern pattern = recurringPatternRepository
                    .findByCategoryIgnoreCase(generated.category())
                    .orElseGet(() -> {
                        RecurringPattern newPattern = new RecurringPattern();
                        newPattern.setCategory(generated.category());
                        return newPattern;
                    });

            pattern.setSummary(generated.summary());

            RecurringPattern savedPattern =
                    recurringPatternRepository.save(pattern);

            // Replace recommendations only after successful AI generation.
            recommendationRepository.deleteByRecurringPatternId(
                    savedPattern.getId()
            );

            List<Recommendation> newRecommendations =
                    generated.recommendations()
                            .stream()
                            .map(text -> {
                                Recommendation recommendation =
                                        new Recommendation();

                                recommendation.setRecurringPattern(savedPattern);
                                recommendation.setRecommendationText(text);

                                return recommendation;
                            })
                            .toList();

            recommendationRepository.saveAll(newRecommendations);

            // Rebuild feedback-to-pattern relationships.
            for (FeedbackAnalysis analysis : generated.analyses()) {

                relationships.add(
                        new FeedbackRecurringPattern(
                                analysis.getFeedback(),
                                savedPattern
                        )
                );
            }
        }

        // 7. Persist all current feedback relationships.
        if (!relationships.isEmpty()) {
            feedbackRecurringPatternRepository.saveAll(relationships);
        }

        log.info(
                "Pattern and recommendation refresh completed. Patterns: {}",
                generatedPatterns.size()
        );

        return generatedPatterns.size();
    }

    private String generateSummary(
            String category,
            List<FeedbackAnalysis> analyses) {

        try {
            String systemPrompt = loadSystemPrompt();

            List<String> feedbackTexts = analyses.stream()
                    .map(analysis -> analysis.getFeedback().getFeedbackText())
                    .toList();

            String feedbackRecordsJson =
                    objectMapper.writeValueAsString(feedbackTexts);

            systemPrompt = systemPrompt
                    .replace("{category}", category)
                    .replace("{feedbackRecords}", feedbackRecordsJson);

            String aiOutput = chatClient.prompt()
                    .system(systemPrompt)
                    .call()
                    .content();

            return validateAndExtractSummary(aiOutput);

        } catch (JacksonException exception) {
            throw new IllegalStateException(
                    "Failed to prepare feedback records for pattern generation",
                    exception
            );
        }
    }

    private String validateAndExtractSummary(String aiOutput) {

        if (aiOutput == null || aiOutput.isBlank()) {
            throw new IllegalStateException(
                    "AI returned an empty pattern summary response"
            );
        }

        String json = extractJson(aiOutput);

        try {
            PatternSummaryAiResponse response =
                    objectMapper.readValue(
                            json,
                            PatternSummaryAiResponse.class
                    );

            if (response.summary() == null
                    || response.summary().isBlank()) {
                throw new IllegalStateException(
                        "AI returned an empty pattern summary"
                );
            }

            String summary = response.summary().trim();

            if (summary.length() > 2000) {
                throw new IllegalStateException(
                        "AI pattern summary exceeds the allowed length"
                );
            }

            return summary;

        } catch (JacksonException exception) {
            throw new IllegalStateException(
                    "AI returned an invalid pattern summary JSON response",
                    exception
            );
        }
    }

    private String extractJson(String aiOutput) {

        if (aiOutput == null || aiOutput.isBlank()) {
            throw new IllegalStateException("AI returned an empty response");
        }

        String cleaned = aiOutput.trim();

        // Remove Markdown code fences.
        cleaned = cleaned.replaceAll(
                "(?is)^\\s*```(?:json)?\\s*",
                ""
        );

        cleaned = cleaned.replaceAll(
                "(?is)\\s*```\\s*$",
                ""
        );

        // Extract the JSON object, ignoring surrounding text such as [assistant.
        int firstBrace = cleaned.indexOf('{');
        int lastBrace = cleaned.lastIndexOf('}');

        if (firstBrace == -1 || lastBrace == -1 || firstBrace >= lastBrace) {
            log.error("AI response contains no extractable JSON object: [{}]", cleaned);

            throw new IllegalStateException(
                    "AI response does not contain a valid JSON object"
            );
        }

        return cleaned.substring(firstBrace, lastBrace + 1);
    }

    private String loadSystemPrompt() {

        try {
            ClassPathResource resource =
                    new ClassPathResource(
                            "prompts/pattern-summary-system.st"
                    );

            return StreamUtils.copyToString(
                    resource.getInputStream(),
                    StandardCharsets.UTF_8
            );

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Unable to load pattern summary prompt",
                    exception
            );
        }
    }

    private List<String> generateRecommendations(
            String category,
            String patternSummary,
            List<FeedbackAnalysis> analyses) {

        try {
            String systemPrompt = loadRecommendationPrompt();

            List<FeedbackEvidence> evidence = analyses.stream()
                    .limit(MAX_FEEDBACK_EXAMPLES)
                    .map(analysis -> new FeedbackEvidence(
                            analysis.getFeedback().getFeedbackText(),
                            analysis.getSentiment(),
                            analysis.getUrgency()
                    ))
                    .toList();

            String feedbackRecordsJson =
                    objectMapper.writeValueAsString(evidence);

            systemPrompt = systemPrompt
                    .replace("{category}", category)
                    .replace("{patternSummary}", patternSummary)
                    .replace("{feedbackRecords}", feedbackRecordsJson);

            String aiOutput = chatClient.prompt()
                    .system(systemPrompt)
                    .call()
                    .content();

            return validateRecommendations(aiOutput);

        } catch (JacksonException exception) {
            throw new IllegalStateException(
                    "Failed to prepare feedback evidence for recommendation generation",
                    exception
            );
        }
    }

    private List<String> validateRecommendations(String aiOutput) {

        if (aiOutput == null || aiOutput.isBlank()) {
            throw new IllegalStateException(
                    "AI returned an empty recommendation response"
            );
        }

        String json = extractJson(aiOutput);

        try {
            RecommendationAiResponse response =
                    objectMapper.readValue(
                            json,
                            RecommendationAiResponse.class
                    );

            if (response.recommendations() == null
                    || response.recommendations().size() < 2
                    || response.recommendations().size() > 3) {

                throw new IllegalStateException(
                        "AI must return between 2 and 3 recommendations"
                );
            }

            List<String> recommendations = response.recommendations()
                    .stream()
                    .map(item -> {
                        if (item == null || item.isBlank()) {
                            throw new IllegalStateException(
                                    "AI returned an empty recommendation"
                            );
                        }

                        String recommendation = item.trim();

                        if (recommendation.length() > 1000) {
                            throw new IllegalStateException(
                                    "Recommendation exceeds the allowed length"
                            );
                        }

                        return recommendation;
                    })
                    .toList();

            long distinctCount = recommendations.stream()
                    .map(String::toLowerCase)
                    .distinct()
                    .count();

            if (distinctCount != recommendations.size()) {
                throw new IllegalStateException(
                        "AI returned duplicate recommendations"
                );
            }

            return recommendations;

        } catch (JacksonException exception) {
            throw new IllegalStateException(
                    "AI returned invalid recommendation JSON",
                    exception
            );
        }
    }

    private String loadRecommendationPrompt() {

        try {
            ClassPathResource resource =
                    new ClassPathResource(
                            "prompts/recommendation-system.st"
                    );

            return StreamUtils.copyToString(
                    resource.getInputStream(),
                    StandardCharsets.UTF_8
            );

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Unable to load recommendation prompt",
                    exception
            );
        }
    }

    private record GeneratedPattern(
            String category,
            String summary,
            List<FeedbackAnalysis> analyses,
            List<String> recommendations
    ) {
    }

    private record FeedbackEvidence(
            String feedbackText,
            String sentiment,
            String urgency
    ) {
    }


    @Transactional
    public int refreshPatternsForCategories(Set<String> affectedCategories) {

        if (affectedCategories == null || affectedCategories.isEmpty()) {
            log.info("No affected categories found. Skipping pattern refresh.");
            return 0;
        }

        // 1. Generate and validate all affected patterns before database changes.
        List<GeneratedPattern> generatedPatterns = new ArrayList<>();

        for (String category : affectedCategories) {

            List<FeedbackAnalysis> analyses =
                    feedbackAnalysisRepository
                            .findByCategoryIgnoreCaseOrderByAnalyzedAtDesc(category)
                            .stream()
                            .filter(analysis ->
                                    analysis.getFeedback().getAnalysisStatus()
                                            == AnalysisStatus.COMPLETED)
                            .toList();

            // Categories with fewer than three completed analyses
            // must not have a recurring pattern.
            if (analyses.size() < MINIMUM_FEEDBACK_COUNT) {
                continue;
            }

            List<FeedbackAnalysis> examples = analyses.stream()
                    .limit(MAX_FEEDBACK_EXAMPLES)
                    .toList();

            String summary = generateSummary(category, examples);

            List<String> recommendations = generateRecommendations(
                    category,
                    summary,
                    analyses
            );

            generatedPatterns.add(
                    new GeneratedPattern(
                            category,
                            summary,
                            analyses,
                            recommendations
                    )
            );
        }

        // 2. Synchronize only the affected categories.
        for (String category : affectedCategories) {

            RecurringPattern existingPattern =
                    recurringPatternRepository
                            .findByCategoryIgnoreCase(category)
                            .orElse(null);

            GeneratedPattern generated = generatedPatterns.stream()
                    .filter(pattern ->
                            pattern.category().equalsIgnoreCase(category))
                    .findFirst()
                    .orElse(null);

            // The category is no longer eligible.
            if (generated == null) {

                if (existingPattern != null) {
                    feedbackRecurringPatternRepository
                            .deleteByRecurringPattern_Id(existingPattern.getId());

                    recommendationRepository
                            .deleteByRecurringPatternId(existingPattern.getId());

                    recurringPatternRepository.delete(existingPattern);
                }

                continue;
            }

            // Create or update the recurring pattern.
            RecurringPattern pattern = existingPattern != null
                    ? existingPattern
                    : new RecurringPattern();

            pattern.setCategory(generated.category());
            pattern.setSummary(generated.summary());

            RecurringPattern savedPattern =
                    recurringPatternRepository.save(pattern);

            // Replace recommendations for this pattern only.
            recommendationRepository.deleteByRecurringPatternId(
                    savedPattern.getId()
            );

            List<Recommendation> newRecommendations =
                    generated.recommendations()
                            .stream()
                            .map(text -> {
                                Recommendation recommendation = new Recommendation();
                                recommendation.setRecurringPattern(savedPattern);
                                recommendation.setRecommendationText(text);
                                return recommendation;
                            })
                            .toList();

            recommendationRepository.saveAll(newRecommendations);

            // Replace feedback relationships for this pattern only.
            feedbackRecurringPatternRepository
                    .deleteByRecurringPattern_Id(savedPattern.getId());

            List<FeedbackRecurringPattern> relationships =
                    generated.analyses()
                            .stream()
                            .map(analysis ->
                                    new FeedbackRecurringPattern(
                                            analysis.getFeedback(),
                                            savedPattern
                                    )
                            )
                            .toList();

            feedbackRecurringPatternRepository.saveAll(relationships);
        }

        log.info(
                "Category-specific pattern refresh completed. Affected categories: {}, refreshed patterns: {}",
                affectedCategories.size(),
                generatedPatterns.size()
        );

        return generatedPatterns.size();
    }

}