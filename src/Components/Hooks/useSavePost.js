import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleSavePost } from "../services/postService";

export function useSavePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId) => toggleSavePost(postId),

    // 💣 Optimistic Update
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ["posts"] });

      const previousPosts = queryClient.getQueriesData({
        queryKey: ["posts"],
      });

      // 🔥 update posts
      previousPosts.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old?.pages) return old;

          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              posts: page.posts.map((p) =>
                p._id === postId
                  ? { ...p, isSaved: !p.isSaved }
                  : p
              ),
            })),
          };
        });
      });

      return { previousPosts };
    },

    // ❌ rollback
    onError: (err, postId, context) => {
      context.previousPosts.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    // ✅ sync
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
    },
  });
}