export interface PatternResponse {
  id: number;
  category: string;
  summary: string;
  feedbackCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PatternDetailResponse {
  id: number;
  category: string;
  summary: string;
  feedbackCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PatternFeedbackResponse {
  feedbackId: number;
  feedbackText: string;
  sentiment: string;
  urgency: string;
  feedbackDate: string | null;
}

export interface PatternRecommendationItem {
  id: number;
  recommendationText: string;
  createdAt: string;
}

export interface PatternRecommendationsResponse {
  patternId: number;
  recommendations: PatternRecommendationItem[];
}

export interface RecommendationResponse {
  id: number;
  patternId: number;
  category: string;
  patternSummary: string;
  recommendationText: string;
  createdAt: string;
}