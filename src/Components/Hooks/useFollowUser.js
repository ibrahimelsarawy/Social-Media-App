import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export function useFollowUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId) => {
      const token = localStorage.getItem("userToken");

      return axios.put(
        `https://route-posts.routemisr.com/users/${userId}/follow`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
    },

    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({
        queryKey: ["profile", userId],
      });

      // 🔥 الصفحة دي
      queryClient.invalidateQueries({
        queryKey: ["all-suggestions"],
      });

      // 🔥 الهوم
      queryClient.invalidateQueries({
        queryKey: ["suggestedFriends"],
      });

      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });
    },
  });
}
