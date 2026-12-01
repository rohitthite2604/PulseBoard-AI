
import { useQuery } from "@tanstack/react-query";

import { dashboardApi } from "../services/dashboard-api";
import type { DashboardDateFilters } from "../services/dashboard-api";

export const dashboardKeys = {
  all: ["dashboard"] as const,

  overview: (filters: DashboardDateFilters) =>
    [...dashboardKeys.all, "overview", filters] as const,

  sentiment: (filters: DashboardDateFilters) =>
    [...dashboardKeys.all, "sentiment", filters] as const,

  category: (filters: DashboardDateFilters) =>
    [...dashboardKeys.all, "category", filters] as const,

  urgency: (filters: DashboardDateFilters) =>
    [...dashboardKeys.all, "urgency", filters] as const,

  recentFeedback: (filters: DashboardDateFilters) =>
    [...dashboardKeys.all, "recent-feedback", filters] as const,

  recurringPatterns: () =>
    [...dashboardKeys.all, "recurring-patterns"] as const,
};

export function useDashboardOverview(
  filters: DashboardDateFilters = {}
) {
  return useQuery({
    queryKey: dashboardKeys.overview(filters),
    queryFn: () => dashboardApi.getOverview(filters),
  });
}

export function useSentimentDistribution(
  filters: DashboardDateFilters = {}
) {
  return useQuery({
    queryKey: dashboardKeys.sentiment(filters),
    queryFn: () => dashboardApi.getSentimentDistribution(filters),
  });
}

export function useCategoryDistribution(
  filters: DashboardDateFilters = {}
) {
  return useQuery({
    queryKey: dashboardKeys.category(filters),
    queryFn: () => dashboardApi.getCategoryDistribution(filters),
  });
}

export function useUrgencyDistribution(
  filters: DashboardDateFilters = {}
) {
  return useQuery({
    queryKey: dashboardKeys.urgency(filters),
    queryFn: () => dashboardApi.getUrgencyDistribution(filters),
  });
}

export function useRecentFeedback(
  filters: DashboardDateFilters = {}
) {
  return useQuery({
    queryKey: dashboardKeys.recentFeedback(filters),
    queryFn: () => dashboardApi.getRecentFeedback(filters),
  });
}

export function useDashboardRecurringPatterns() {
  return useQuery({
    queryKey: dashboardKeys.recurringPatterns(),
    queryFn: () => dashboardApi.getRecurringPatterns(),
  });
}
