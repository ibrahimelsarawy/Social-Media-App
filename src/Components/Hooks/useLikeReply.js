import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export function useLikeReply(userId, activeCommentId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, replyId }) =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${replyId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      ),

    onMutate: async ({ replyId }) => {
      await queryClient.cancelQueries({
        queryKey: ["replies", activeCommentId],
      });

      const previous = queryClient.getQueryData(["replies", activeCommentId]);

      queryClient.setQueryData(["replies", activeCommentId], (old) => {
        if (!old?.data?.data?.replies) return old;

        const updatedReplies = old.data.data.replies.map((r) => {
          if (r._id !== replyId) return r;

          const likesArr = r.likes || [];
          const isLiked = likesArr.includes(userId);

          const newLikes = isLiked
            ? likesArr.filter((id) => id !== userId)
            : [...likesArr, userId];

          return {
            ...r,
            likes: newLikes,
            likesCount: newLikes.length,
          };
        });

        return {
          ...old,
          data: {
            ...old.data,
            data: {
              ...old.data.data,
              replies: updatedReplies,
            },
          },
        };
      });

      return { previous };
    },

    onError: (_, __, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          ["replies", activeCommentId],
          context.previous,
        );
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["replies", activeCommentId],
      });
    },
  });
}
