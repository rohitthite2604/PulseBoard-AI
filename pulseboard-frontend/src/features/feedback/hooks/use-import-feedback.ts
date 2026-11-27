import { useMutation, useQueryClient } from "@tanstack/react-query";
import { feedbackApi } from "../services/feedback-api";

export const useImportFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: feedbackApi.importFeedback,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["feedback"],
      });
    },
  });
};