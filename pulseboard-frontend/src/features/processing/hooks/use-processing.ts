
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { feedbackKeys } from "@/features/feedback/hooks/use-feedback";
import { dashboardKeys } from "@/features/dashboard/hooks/use-dashboard";

import { processingApi } from "../services/processing-api";
import type { BatchAnalysisRequest } from "../types/processing.types";
import { patternKeys } from "@/features/recurring-issues/hooks/use-patterns";

export const processingKeys = {
  all: ["processing"] as const,

  pending: (page: number, size: number) =>
    [...processingKeys.all, "pending", page, size] as const,

  failed: (page: number, size: number) =>
    [...processingKeys.all, "failed", page, size] as const,
};

// Pending feedback query
export function usePendingFeedback(page = 0, size = 10) {
  return useQuery({
    queryKey: processingKeys.pending(page, size),
    queryFn: () => processingApi.getPendingFeedback(page, size),
  });
}

// Failed feedback query
export function useFailedFeedback(page = 0, size = 10) {
  return useQuery({
    queryKey: processingKeys.failed(page, size),
    queryFn: () => processingApi.getFailedFeedback(page, size),
  });
}

// Batch analysis mutation
export function useRunBatchAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: BatchAnalysisRequest) =>
      processingApi.runBatchAnalysis(request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: processingKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: feedbackKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: dashboardKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: patternKeys.all,
        }),
      ]);
    },
  });
}

// Retry individual failed feedback
export function useRetryFailedAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (feedbackId: number) =>
      processingApi.retryFailedAnalysis(feedbackId),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: processingKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: feedbackKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: dashboardKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: patternKeys.all,
        }),
      ]);
    },
  });
}
