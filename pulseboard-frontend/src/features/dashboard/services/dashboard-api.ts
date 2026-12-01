
import apiClient from "@/services/api-client";

import type {
  DashboardOverview,
  SentimentDistribution,
  CategoryDistribution,
  UrgencyDistribution,
  RecentFeedbackResponse,
  DashboardPatternsResponse,
} from "../types/dashboard.types";

export interface DashboardDateFilters {
  startDate?: string;
  endDate?: string;
}

export const dashboardApi = {
  getOverview: async (filters: DashboardDateFilters = {}) => {
    const response = await apiClient.get<DashboardOverview>(
      "/dashboard/overview",
      { params: filters }
    );

    return response.data;
  },

  getSentimentDistribution: async (
    filters: DashboardDateFilters = {}
  ) => {
    const response = await apiClient.get<SentimentDistribution>(
      "/dashboard/sentiment-distribution",
      { params: filters }
    );

    return response.data;
  },

  getCategoryDistribution: async (
    filters: DashboardDateFilters = {}
  ) => {
    const response = await apiClient.get<CategoryDistribution>(
      "/dashboard/category-distribution",
      { params: filters }
    );

    return response.data;
  },

  getUrgencyDistribution: async (
    filters: DashboardDateFilters = {}
  ) => {
    const response = await apiClient.get<UrgencyDistribution>(
      "/dashboard/urgency-distribution",
      { params: filters }
    );

    return response.data;
  },

  getRecentFeedback: async (filters: DashboardDateFilters = {}) => {
    const response = await apiClient.get<RecentFeedbackResponse>(
      "/dashboard/recent-feedback",
      { params: filters }
    );

    return response.data;
  },

  getRecurringPatterns: async () => {
    const response = await apiClient.get<DashboardPatternsResponse>(
        "/patterns",
        {
        params: {
            page: 0,
            size: 3,
        },
        }
    );

    return response.data;
    },
};
