// hooks/usePosts.js
import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchPosts } from "../services/postService";

export const usePosts = ({ token, userId, activeTab }) => {
  return useInfiniteQuery({
    queryKey: ["posts", activeTab, userId],
    queryFn: ({ pageParam }) =>
      fetchPosts({ pageParam, userId, token, activeTab }),

    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage?.nextPage,

    enabled: !!token && !!userId,
  });
};