package com.pulseboard.pulseboardbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "feedback_recurring_pattern")
@Getter
@Setter
@NoArgsConstructor
public class FeedbackRecurringPattern {

    @EmbeddedId
    private FeedbackRecurringPatternId id;

    @MapsId("feedbackId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "feedback_id", nullable = false)
    private Feedback feedback;

    @MapsId("recurringPatternId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recurring_pattern_id", nullable = false)
    private RecurringPattern recurringPattern;

    public FeedbackRecurringPattern(
            Feedback feedback,
            RecurringPattern recurringPattern) {

        this.feedback = feedback;
        this.recurringPattern = recurringPattern;

        this.id = new FeedbackRecurringPatternId();
        this.id.setFeedbackId(feedback.getId());
        this.id.setRecurringPatternId(recurringPattern.getId());
    }
}