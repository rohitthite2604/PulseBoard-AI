
import { useQuery } from "@tanstack/react-query";

import { patternsApi } from "../services/patterns-api";
import type {
  PaginationFilters,
  PatternFilters,
} from "../services/patterns-api";

export const patternKeys = {
  all: ["patterns"] as const,

  lists: () => [...patternKeys.all, "list"] as const,
  list: (filters: PatternFilters) =>
    [...patternKeys.lists(), filters] as const,

  details: () => [...patternKeys.all, "detail"] as const,
  detail: (patternId: number) =>
    [...patternKeys.details(), patternId] as const,

  feedback: (patternId: number, filters: PaginationFilters) =>
    [...patternKeys.all, "feedback", patternId, filters] as const,

  recommendations: () =>
    [...patternKeys.all, "recommendations"] as const,

  patternRecommendations: (patternId: number) =>
    [...patternKeys.all, "pattern-recommendations", patternId] as const,
};

export function usePatterns(filters: PatternFilters = {}) {
  return useQuery({
    queryKey: patternKeys.list(filters),
    queryFn: () => patternsApi.getPatterns(filters),
  });
}

export function usePatternDetail(patternId: number) {
  return useQuery({
    queryKey: patternKeys.detail(patternId),
    queryFn: () => patternsApi.getPatternById(patternId),
    enabled: Number.isInteger(patternId) && patternId > 0,
  });
}

export function usePatternFeedback(
  patternId: number,
  filters: PaginationFilters = {},
) {
  return useQuery({
    queryKey: patternKeys.feedback(patternId, filters),
    queryFn: () => patternsApi.getPatternFeedback(patternId, filters),
    enabled: Number.isInteger(patternId) && patternId > 0,
  });
}

export function usePatternRecommendations(patternId: number) {
  return useQuery({
    queryKey: patternKeys.patternRecommendations(patternId),
    queryFn: () => patternsApi.getPatternRecommendations(patternId),
    enabled: Number.isInteger(patternId) && patternId > 0,
  });
}

export function useRecommendations(filters: PatternFilters = {}) {
  return useQuery({
    queryKey: [...patternKeys.recommendations(), filters],
    queryFn: () => patternsApi.getRecommendations(filters),
  });
}
