import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export function useLikeComment(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, commentId }) =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
      ),

    // 🔥 OPTIMISTIC UPDATE
    onMutate: async ({ postId, commentId }) => {
      await queryClient.cancelQueries({
        queryKey: ["getPostComments", postId],
      });

      const previous = queryClient.getQueryData([
        "getPostComments",
        postId,
      ]);

      queryClient.setQueryData(
        ["getPostComments", postId],
        (old) => {
          if (!old?.data?.data?.comments) return old;

          return {
            ...old,
            data: {
              ...old.data,
              data: {
                ...old.data.data,
                comments: old.data.data.comments.map((c) => {
                  if (c._id !== commentId) return c;

                  const likesArr = c.likes || [];
                  const isLiked = likesArr.includes(userId);

                  // 🔥 الحل الصح
                  const newLikes = isLiked
                    ? likesArr.filter((id) => id !== userId)
                    : [...likesArr, userId];

                  return {
                    ...c,
                    likes: newLikes,
                    likesCount: newLikes.length, // ✅ مفيش -1 خالص
                  };
                }),
              },
            },
          };
        }
      );

      return { previous };
    },

    // ❌ لو حصل error رجّع القديم
    onError: (err, variables, context) => {
      queryClient.setQueryData(
        ["getPostComments", variables.postId],
        context.previous
      );
    },

    // 🔄 sync مع السيرفر
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["getPostComments", variables.postId],
      });
    },
  });
}