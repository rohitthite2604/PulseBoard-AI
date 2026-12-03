
import apiClient from "@/services/api-client";

import type {
  BatchAnalysisRequest,
  BatchAnalysisResponse,
  RetryAnalysisResponse,
  ProcessingFeedbackResponse,
} from "../types/processing.types";

export const processingApi = {
  getPendingFeedback: async (
    page = 0,
    size = 10
  ): Promise<ProcessingFeedbackResponse> => {
    const response = await apiClient.get<ProcessingFeedbackResponse>(
      "/feedback",
      {
        params: {
          page,
          size,
          analysisStatus: "PENDING",
        },
      }
    );

    return response.data;
  },

  getFailedFeedback: async (
    page = 0,
    size = 10
  ): Promise<ProcessingFeedbackResponse> => {
    const response = await apiClient.get<ProcessingFeedbackResponse>(
      "/feedback",
      {
        params: {
          page,
          size,
          analysisStatus: "FAILED",
        },
      }
    );

    return response.data;
  },

  runBatchAnalysis: async (
    request: BatchAnalysisRequest
  ): Promise<BatchAnalysisResponse> => {
    const response = await apiClient.post<BatchAnalysisResponse>(
      "/analysis/batch",
      request,
      {
        timeout: 300000, // 5 minutes
      }
    );

    return response.data;
  },

  retryFailedAnalysis: async (
    feedbackId: number
  ): Promise<RetryAnalysisResponse> => {
    const response = await apiClient.post<RetryAnalysisResponse>(
      `/feedback/${feedbackId}/retry-analysis`
    );

    return response.data;
  },
};
