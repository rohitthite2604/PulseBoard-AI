import apiClient from "@/services/api-client";
import type {
  CreateFeedbackRequest,
  FeedbackDetail,
  FeedbackFilters,
  FeedbackListItem,
  PaginationResponse,
} from "../types/feedback.types";
import type { FeedbackImportResponse } from "../types/feedback-import.types";

export const feedbackApi = {
  getFeedback: async (filters: FeedbackFilters = {}) => {
    const response = await apiClient.get<
      PaginationResponse<FeedbackListItem>
    >("/feedback", {
      params: filters,
    });

    return response.data;
  },

  getFeedbackById: async (id: number) => {
    const response = await apiClient.get<FeedbackDetail>(
      `/feedback/${id}`
    );

    return response.data;
  },

  createFeedback: async (request: CreateFeedbackRequest) => {
    const response = await apiClient.post<FeedbackDetail>(
      "/feedback",
      request
    );

    return response.data;
  },

  importFeedback: async (file: File): Promise<FeedbackImportResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<FeedbackImportResponse>(
      "/feedback/import",
      formData
    );

    return response.data;
  },
  
};