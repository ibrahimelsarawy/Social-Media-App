import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export function useLikeReply(userId, activeCommentId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, replyId }) => {
      return axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${replyId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
      );
    },

    // 🔥 OPTIMISTIC UPDATE
    onMutate: async ({ replyId }) => {
      await queryClient.cancelQueries(["replies", activeCommentId]);

      const previous = queryClient.getQueryData([
        "replies",
        activeCommentId,
      ]);

      queryClient.setQueryData(["replies", activeCommentId], (old) => {
        if (!old) return old;

        const replies = old.data.data.replies.map((r) => {
          if (r._id !== replyId) return r;

          const isLiked = r.likes?.includes(userId);

          return {
            ...r,
            likes: isLiked
              ? r.likes.filter((id) => id !== userId)
              : [...(r.likes || []), userId],
            likesCount: isLiked
              ? (r.likesCount || 1) - 1
              : (r.likesCount || 0) + 1,
          };
        });

        return {
          ...old,
          data: {
            ...old.data,
            data: {
              ...old.data.data,
              replies,
            },
          },
        };
      });

      return { previous };
    },

    onError: (err, variables, context) => {
      // ❌ رجّع القديم
      queryClient.setQueryData(
        ["replies", activeCommentId],
        context.previous
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries(["replies", activeCommentId]);
    },
  });
}