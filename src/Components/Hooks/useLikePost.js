import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export function useLikePost(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId) => {
      return axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );
    },

    // 💣 OPTIMISTIC UPDATE
    onMutate: async (postId) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ["posts"] }),
        queryClient.cancelQueries({ queryKey: ["userPosts"] }),
      ]);
      const previousPosts = queryClient.getQueriesData({
        queryKey: ["posts"],
      });

      const previousUserPosts = queryClient.getQueriesData({
        queryKey: ["userPosts"],
      });

      const previousSingle = queryClient.getQueryData([
        "getSinglePosts",
        postId,
      ]);

      // =========================
      // 🔥 UPDATE HOME POSTS
      // =========================
      previousPosts.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old?.pages) return old;

          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              posts: page.posts.map((p) => {
                const likesArr = p.likes || [];
                const liked = likesArr.includes(userId);

                if (p._id !== postId) return p;

                return {
                  ...p,
                  likes: liked
                    ? likesArr.filter((id) => id !== userId)
                    : [...likesArr, userId],
                  likesCount: liked
                    ? (p.likesCount || 0) - 1
                    : (p.likesCount || 0) + 1,
                };
              }),
            })),
          };
        });
      });

      // =========================
      // 🔥 UPDATE PROFILE POSTS
      // =========================
      previousUserPosts.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old?.data?.posts) return old;

          return {
            ...old,
            data: {
              ...old.data,
              posts: old.data.posts.map((p) => {
                const likesArr = p.likes || [];
                const liked = likesArr.includes(userId);

                if (p._id !== postId) return p;

                return {
                  ...p,
                  likes: liked
                    ? likesArr.filter((id) => id !== userId)
                    : [...likesArr, userId],
                  likesCount: liked
                    ? (p.likesCount || 0) - 1
                    : (p.likesCount || 0) + 1,
                };
              }),
            },
          };
        });
      });

      // =========================
      // 🔥 UPDATE POST DETAILS
      // =========================
      queryClient.setQueryData(["getSinglePosts", postId], (old) => {
        if (!old) return old;

        const p = old.data.data.post;
        const likesArr = p.likes || [];
        const liked = p.likes?.includes(userId);
        return {
          ...old,
          data: {
            ...old.data,
            data: {
              ...old.data.data,
              post: {
                ...p,
                likes: liked
                  ? likesArr.filter((id) => id !== userId)
                  : [...likesArr, userId],
                likesCount: liked
                  ? (p.likesCount || 0) - 1
                  : (p.likesCount || 0) + 1,
              },
            },
          },
        };
      });

      return { previousPosts, previousUserPosts, previousSingle };
    },

    // ❌ لو فشل
    onError: (err, postId, context) => {
      if (!context) return;

      context.previousPosts.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });

      context.previousUserPosts.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });

      queryClient.setQueryData(
        ["getSinglePosts", postId],
        context.previousSingle,
      );
    },

    // ✅ SYNC مع السيرفر
    onSuccess: (res, postId) => {
      const updatedPost = res.data.data.post;

      // 🔥 HOME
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
                p._id === postId
                  ? {
                      ...p, // القديم فيه sharedPost
                      ...updatedPost, // الجديد فيه likes
                      sharedPost: p.sharedPost, // 👈 نحافظ عليه
                    }
                  : p,
              ),
            })),
          };
        });
      });

      // 🔥 PROFILE
      const userPostsQueries = queryClient.getQueriesData({
        queryKey: ["userPosts"],
      });

      userPostsQueries.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old?.data?.posts) return old;

          return {
            ...old,
            data: {
              ...old.data,
              posts: old.data.posts.map((p) =>
                p._id === postId
                  ? {
                      ...p, // القديم فيه sharedPost
                      ...updatedPost, // الجديد فيه likes
                      sharedPost: p.sharedPost, // 👈 نحافظ عليه
                    }
                  : p,
              ),
            },
          };
        });
      });

      // 🔥 DETAILS
      queryClient.setQueryData(["getSinglePosts", postId], (old) => {
        if (!old) return old;

        return {
          ...old,
          data: {
            ...old.data,
            data: {
              ...old.data.data,
              post: {
                ...old.data.data.post,
                ...updatedPost,
                sharedPost: old.data.data.post.sharedPost,
              },
            },
          },
        };
      });
    },
  });
}
