import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export function useBookmarkPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId) =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/bookmark`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      ),

    // ✅ Optimistic بسيط
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ["savedPosts"] });
      await queryClient.cancelQueries({ queryKey: ["userProfile"] });

      const savedQueries = queryClient.getQueriesData({
        queryKey: ["savedPosts"],
      });
      const postsQueries = queryClient.getQueriesData({
        queryKey: ["posts"],
      });

      postsQueries.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old?.pages) return old;

          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              posts: page.posts.map((p) =>
                p._id === postId ? { ...p, bookmarked: !p.bookmarked } : p,
              ),
            })),
          };
        });
      });
      savedQueries.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old) return old;

          const posts =
            old?.data?.posts || old?.data?.data?.posts || old?.posts || [];

          return {
            ...old,
            data: {
              ...(old.data || {}),
              posts: posts.filter((p) => p._id !== postId),
            },
          };
        });
      });

      const profileQueries = queryClient.getQueriesData({
        queryKey: ["userProfile"],
      });

      profileQueries.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old) return old;

          const savedPosts =
            old?.data?.savedPosts || old?.data?.data?.savedPosts || [];

          return {
            ...old,
            data: {
              ...(old.data || {}),
              savedPosts: savedPosts.filter((p) => p._id !== postId),
            },
          };
        });
      });
    },

    // ✅ بعد ما السيرفر يرد
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userProfile"] }); // 🔥 مهم
    },
  });
}
