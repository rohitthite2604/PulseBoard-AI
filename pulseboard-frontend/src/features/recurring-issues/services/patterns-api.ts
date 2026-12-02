
import apiClient from "@/services/api-client";

import type { PaginationResponse } from "@/features/feedback/types/feedback.types";

import type {
  PatternResponse,
  PatternDetailResponse,
  PatternFeedbackResponse,
  PatternRecommendationsResponse,
  RecommendationResponse,
} from "../types/patterns.types";

export interface PatternFilters {
  page?: number;
  size?: number;
  category?: string;
  search?: string;
}

export interface PaginationFilters {
  page?: number;
  size?: number;
}

export const patternsApi = {
  getPatterns: async (
    filters: PatternFilters = {},
  ): Promise<PaginationResponse<PatternResponse>> => {
    const response = await apiClient.get<PaginationResponse<PatternResponse>>(
      "/patterns",
      { params: filters },
    );

    return response.data;
  },

  getPatternById: async (
    patternId: number,
  ): Promise<PatternDetailResponse> => {
    const response = await apiClient.get<PatternDetailResponse>(
      `/patterns/${patternId}`,
    );

    return response.data;
  },

  getPatternFeedback: async (
    patternId: number,
    filters: PaginationFilters = {},
  ): Promise<PaginationResponse<PatternFeedbackResponse>> => {
    const response = await apiClient.get<
      PaginationResponse<PatternFeedbackResponse>
    >(`/patterns/${patternId}/feedback`, { params: filters });

    return response.data;
  },

  getPatternRecommendations: async (
    patternId: number,
  ): Promise<PatternRecommendationsResponse> => {
    const response = await apiClient.get<PatternRecommendationsResponse>(
      `/patterns/${patternId}/recommendations`,
    );

    return response.data;
  },

  getRecommendations: async (
    filters: PatternFilters = {},
  ): Promise<PaginationResponse<RecommendationResponse>> => {
    const response = await apiClient.get<
      PaginationResponse<RecommendationResponse>
    >("/recommendations", { params: filters });

    return response.data;
  },
};
