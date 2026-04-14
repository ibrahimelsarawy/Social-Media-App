import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useContext } from "react";
import { AuthContext } from "../../Context/AuthContext";

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  const { setUserData } = useContext(AuthContext); // 🔥 أهم سطر

  return useMutation({
    mutationFn: (formData) => {
      return axios.put(
        "https://route-posts.routemisr.com/users/upload-photo",
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );
    },

    onSuccess: async () => {
      // 🔥 نجيب أحدث بيانات اليوزر
      const { data } = await axios.get(
        "https://route-posts.routemisr.com/users/profile-data",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );

      // 🔥 نحدث الـ Context
      setUserData(data.data.user);

      // 🔥 sync باقي الدنيا
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
  });
}
