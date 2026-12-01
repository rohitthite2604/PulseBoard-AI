
export interface DashboardOverview {
  totalFeedback: number;
  analyzedFeedback: number;
  pendingFeedback: number;
  failedFeedback: number;
  positiveFeedback: number;
  neutralFeedback: number;
  negativeFeedback: number;
  totalRecurringPatterns: number;
  totalRecommendations: number;
}

export interface SentimentDistributionItem {
  sentiment: string;
  count: number;
  percentage: number;
}

export interface SentimentDistribution {
  totalAnalyzed: number;
  distribution: SentimentDistributionItem[];
}

export interface CategoryDistributionItem {
  category: string;
  count: number;
}

export interface CategoryDistribution {
  distribution: CategoryDistributionItem[];
}

export interface UrgencyDistributionItem {
  urgency: string;
  count: number;
  percentage: number;
}

export interface UrgencyDistribution {
  distribution: UrgencyDistributionItem[];
}

export interface RecentFeedbackItem {
  feedbackId: number;
  feedbackText: string;
  sentiment: string | null;
  category: string | null;
  urgency: string | null;
  feedbackDate: string;
}

export interface RecentFeedbackResponse {
  content: RecentFeedbackItem[];
}


export interface DashboardPattern {
  id: number;
  category: string;
  summary: string;
  feedbackCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardPatternsResponse {
  content: DashboardPattern[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
