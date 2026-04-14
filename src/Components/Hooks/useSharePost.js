import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sharePost } from "../services/postService";

export function useSharePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sharePost,

    onSuccess: () => {
      // ❌ مفيش toast هنا
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },

    onError: () => {
      // ❌ مفيش toast هنا برضه
    },
  });
}