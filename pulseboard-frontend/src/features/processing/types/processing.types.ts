
import type {
  AnalysisStatus,
  FeedbackListItem,
  PaginationResponse,
} from "@/features/feedback/types/feedback.types";

export type BatchAnalysisStatus =
  | "COMPLETED"
  | "PARTIALLY_COMPLETED"
  | "FAILED";

export interface BatchAnalysisRequest {
  batchSize: number;
}

export interface BatchAnalysisResponse {
  totalSelected: number;
  processedCount: number;
  successfulCount: number;
  failedCount: number;
  skippedCount: number;
  status: BatchAnalysisStatus;
}

export interface RetryAnalysisResponse {
  feedbackId: number;
  analysisStatus: AnalysisStatus;
  attemptCount: number;
  message: string;
  lastError: string | null;
}

export type ProcessingFeedback = FeedbackListItem;

export type ProcessingFeedbackResponse =
  PaginationResponse<ProcessingFeedback>;
