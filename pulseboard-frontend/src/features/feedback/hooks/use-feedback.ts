import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { feedbackApi } from "../services/feedback-api";
import type {
  CreateFeedbackRequest,
  FeedbackFilters,
} from "../types/feedback.types";

export const feedbackKeys = {
  all: ["feedback"] as const,
  lists: () => [...feedbackKeys.all, "list"] as const,
  list: (filters: FeedbackFilters) =>
    [...feedbackKeys.lists(), filters] as const,
  details: () => [...feedbackKeys.all, "detail"] as const,
  detail: (id: number) =>
    [...feedbackKeys.details(), id] as const,
};

export function useFeedback(filters: FeedbackFilters) {
  return useQuery({
    queryKey: feedbackKeys.list(filters),
    queryFn: () => feedbackApi.getFeedback(filters),
    placeholderData: keepPreviousData,
  });
}

export function useFeedbackDetail(id: number) {
  return useQuery({
    queryKey: feedbackKeys.detail(id),
    queryFn: () => feedbackApi.getFeedbackById(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useCreateFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateFeedbackRequest) =>
      feedbackApi.createFeedback(request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: feedbackKeys.all,
      });
    },
  });
}