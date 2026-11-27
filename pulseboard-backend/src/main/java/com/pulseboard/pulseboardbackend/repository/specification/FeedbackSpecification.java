
package com.pulseboard.pulseboardbackend.repository.specification;

import com.pulseboard.pulseboardbackend.common.enums.AnalysisStatus;
import com.pulseboard.pulseboardbackend.common.enums.FeedbackSource;
import com.pulseboard.pulseboardbackend.entity.Feedback;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public final class FeedbackSpecification {

    private FeedbackSpecification() {
    }

    public static Specification<Feedback> withFilters(
            FeedbackSource source,
            AnalysisStatus analysisStatus,
            String sentiment,
            String category,
            String urgency,
            String search,
            LocalDate startDate,
            LocalDate endDate
    ) {
        return (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Source filter
            if (source != null) {
                predicates.add(
                        cb.equal(root.get("source"), source)
                );
            }

            // Analysis status filter
            if (analysisStatus != null) {
                predicates.add(
                        cb.equal(
                                root.get("analysisStatus"),
                                analysisStatus
                        )
                );
            }

            // Date range filters
            if (startDate != null) {
                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.get("feedbackDate"),
                                startDate
                        )
                );
            }

            if (endDate != null) {
                predicates.add(
                        cb.lessThanOrEqualTo(
                                root.get("feedbackDate"),
                                endDate
                        )
                );
            }

            // Analysis-related filters
            boolean needsAnalysisJoin =
                    sentiment != null ||
                            category != null ||
                            urgency != null;

            if (needsAnalysisJoin) {

                var analysis = root.join(
                        "analysis",
                        JoinType.INNER
                );

                if (sentiment != null && !sentiment.isBlank()) {
                    predicates.add(
                            cb.equal(
                                    cb.lower(analysis.get("sentiment")),
                                    sentiment.trim().toLowerCase()
                            )
                    );
                }

                if (category != null && !category.isBlank()) {
                    predicates.add(
                            cb.equal(
                                    cb.lower(analysis.get("category")),
                                    category.trim().toLowerCase()
                            )
                    );
                }

                if (urgency != null && !urgency.isBlank()) {
                    predicates.add(
                            cb.equal(
                                    cb.lower(analysis.get("urgency")),
                                    urgency.trim().toLowerCase()
                            )
                    );
                }
            }

            // Feedback text search
            if (search != null && !search.isBlank()) {

                String searchPattern =
                        "%" + search.trim().toLowerCase() + "%";

                predicates.add(
                        cb.like(
                                cb.lower(root.get("feedbackText")),
                                searchPattern
                        )
                );
            }

            return cb.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }
}
