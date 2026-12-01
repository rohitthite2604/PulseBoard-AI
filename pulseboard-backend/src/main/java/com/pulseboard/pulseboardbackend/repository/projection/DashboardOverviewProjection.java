package com.pulseboard.pulseboardbackend.repository.projection;

public interface DashboardOverviewProjection {

    Long getTotalFeedback();

    Long getAnalyzedFeedback();

    Long getPendingFeedback();

    Long getFailedFeedback();

    Long getPositiveFeedback();

    Long getNeutralFeedback();

    Long getNegativeFeedback();
}