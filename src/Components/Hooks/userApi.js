import axios from "axios";

// Follow
export const followUser = (id) => {
  const token = localStorage.getItem("userToken");

  return axios.put(
    `https://route-posts.routemisr.com/users/follow/${id}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
};

// Unfollow
export const unfollowUser = (id) => {
  const token = localStorage.getItem("userToken");

  return axios.delete(`https://route-posts.routemisr.com/users/follow/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// ✅ Get User Posts
export const getUserPosts = async (userId) => {
  const token = localStorage.getItem("userToken");

  const { data } = await axios.get(
    `https://route-posts.routemisr.com/users/${userId}/posts`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return data;
};
// ✅ Get User Profile
export const getUserProfile = async (id) => {
  if (!id) return null;

  const token = localStorage.getItem("userToken");

  const { data } = await axios.get(
    `https://route-posts.routemisr.com/users/${id}/profile`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return data.data.user; // 👈 المهم
};
