// hooks/useSavedPosts.js
import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchSavedPosts } from "../services/postService";

export const useSavedPosts = (token, activeTab) => {
  return useInfiniteQuery({
    queryKey: ["savedPosts"],
    queryFn: ({ pageParam }) =>
      fetchSavedPosts({ pageParam, token }),

    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage?.nextPage,

    enabled: activeTab === "saved" && !!token,
  });
};