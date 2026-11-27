package com.pulseboard.pulseboardbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "feedback_analysis")
@Getter
@Setter
@NoArgsConstructor
public class FeedbackAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feedback_id", nullable = false, unique = true)
    private Feedback feedback;

    @Column(nullable = false, length = 20)
    private String sentiment;

    @Column(nullable = false, length = 30)
    private String category;

    @Column(nullable = false, length = 20)
    private String urgency;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String summary;

    @Column(name = "analyzed_at", nullable = false)
    private Instant analyzedAt;
}