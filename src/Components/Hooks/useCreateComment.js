
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createComment } from "../services/postService";

export const useCreateComment = (postId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content) => createComment({ postId, content }),

    onMutate: async (content) => {
      await queryClient.cancelQueries(["getPostComments", postId]);

      const previousComments = queryClient.getQueryData([
        "getPostComments",
        postId,
      ]);

      queryClient.setQueryData(["getPostComments", postId], (old) => {
        if (!old) return old;

        return {
          ...old,
          data: {
            ...old.data,
            data: {
              ...old.data.data,
              comments: [
                {
                  _id: Math.random(),
                  content,
                  createdAt: new Date().toISOString(),
                  user: {
                    name: "You",
                    photo: null,
                  },
                },
                ...old.data.data.comments,
              ],
            },
          },
        };
      });

      return { previousComments };
    },

    onError: (err, variables, context) => {
      queryClient.setQueryData(
        ["getPostComments", postId],
        context.previousComments,
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries(["getPostComments", postId]);
    },
  });
};
