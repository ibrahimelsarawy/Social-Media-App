import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sharePost } from "../services/postService";

export function useSharePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sharePost,

    onSuccess: () => {
  
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },

    onError: () => {
      
    },
  });
}