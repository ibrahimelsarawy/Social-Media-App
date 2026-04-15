import axios from "axios";

const BASE_URL = "https://route-posts.routemisr.com";

export const fetchPosts = async ({
  pageParam = 1,
  userId,
  token,
  activeTab,
}) => {
  let url = "";
  let params = {
    page: pageParam,
    limit: 10,
  };

  //  FEED
  if (activeTab === "feed") {
    url = `${BASE_URL}/posts/feed`;
    params.only = "following";
  }

  //  COMMUNITY
  else if (activeTab === "community") {
    url = `${BASE_URL}/posts`;
  }

  else if (activeTab === "my-posts") {
    url = `${BASE_URL}/posts`;
    params.user = userId; // 
  }

  const { data } = await axios.get(url, {
    params,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return {
    posts: data?.data?.posts ?? [],
    nextPage: data?.meta?.pagination?.nextPage,
  };
};
export const fetchSavedPosts = async ({ pageParam = 1, token }) => {
  const { data } = await axios.get(`${BASE_URL}/users/bookmarks`, {
    params: { page: pageParam },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return {
    posts: data?.data?.bookmarks ?? [],
    nextPage: data?.meta?.nextPage,
  };
};


export const likePost = async (postId, token) => {
  const { data } = await axios.patch(
    `https://route-posts.routemisr.com/posts/${postId}/like`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return data;
};

export const savePost = async (postId, token) => {
  const { data } = await axios.post(
    `https://route-posts.routemisr.com/users/bookmarks`,
    { post: postId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return data;
};


export const toggleSavePost = async (postId) => {
  return axios.post(
    "https://route-posts.routemisr.com/users/bookmarks",
    { post: postId },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    },
  );
};

export const createComment = async ({ postId, content }) => {
  return axios.post(
    `https://route-posts.routemisr.com/posts/${postId}/comment`,
    { content },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    },
  );
};

export const sharePost = async ({ postId, body }) => {
  const trimmedBody = body?.trim();

  const payload = {};

  if (trimmedBody) {
    payload.body = trimmedBody;
  }

  const { data } = await axios.post(
    `https://route-posts.routemisr.com/posts/${postId}/share`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    },
  );

  return data;
};
