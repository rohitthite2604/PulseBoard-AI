package com.pulseboard.pulseboardbackend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@EqualsAndHashCode
public class FeedbackRecurringPatternId implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(name = "feedback_id")
    private Long feedbackId;

    @Column(name = "recurring_pattern_id")
    private Long recurringPatternId;
}