export type FeedbackSource =
  | "SUPPORT"
  | "SURVEY"
  | "REVIEW"
  | "EMAIL"
  | "OTHER";

export type AnalysisStatus =
  | "PENDING"
  | "COMPLETED"
  | "FAILED";

export type Sentiment = "POSITIVE" | "NEGATIVE" | "NEUTRAL";
export type Urgency = "LOW" | "MEDIUM" | "HIGH";

export interface FeedbackListItem {
  id: number;
  feedbackText: string;
  source: FeedbackSource;
  feedbackDate: string | null;
  sentiment: Sentiment | null;
  category: string | null;
  urgency: Urgency | null;
  analysisStatus: AnalysisStatus;
}

export interface FeedbackAnalysis {
  sentiment: Sentiment;
  category: string;
  urgency: Urgency;
  summary: string;
  analyzedAt: string;
}

export interface FeedbackAnalysisMetadata {
  status: AnalysisStatus;
  attemptCount: number;
  lastAttemptAt: string | null;
  lastError: string | null;
}

export interface FeedbackDetail {
  id: number;
  feedbackText: string;
  source: FeedbackSource;
  customerIdentifier: string | null;
  feedbackDate: string | null;
  createdAt: string;
  analysis: FeedbackAnalysis | null;
  analysisMetadata: FeedbackAnalysisMetadata;
}

export interface PaginationResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface FeedbackFilters {
  page?: number;
  size?: number;
  source?: FeedbackSource;
  analysisStatus?: AnalysisStatus;
  sentiment?: Sentiment;
  category?: string;
  urgency?: Urgency;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface CreateFeedbackRequest {
  feedbackText: string;
  source: FeedbackSource;
  customerIdentifier?: string;
  feedbackDate?: string;
}