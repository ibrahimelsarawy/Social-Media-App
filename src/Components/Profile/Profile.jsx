import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ProfileHeader from "../ProfileHeader/ProfileHeader";
import ProfilePosts from "../ProfilePosts/ProfilePosts";
import { useParams } from "react-router-dom";
import axios from "axios";
import { getUserPosts, getUserProfile } from "../Hooks/userApi";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import ProfileSkeleton from './../ProfileSkeleton/ProfileSkeleton';
/* ===========================
🔹 API FUNCTIONS
=========================== */

// 1️⃣ Get My Profile
const getMyProfile = async () => {
  const token = localStorage.getItem("userToken");

  const { data } = await axios.get(
    "https://route-posts.routemisr.com/users/profile-data",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return data;
};

// 2️⃣ Get Saved Posts (ليّ بس)
const getSavedPosts = async () => {
  const token = localStorage.getItem("userToken");

  const { data } = await axios.get(
    "https://route-posts.routemisr.com/users/bookmarks",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return data;
};

/* ===========================
🔹 COMPONENT
=========================== */

export default function Profile() {
  const { id } = useParams();

  const isMyProfile = !id;
  const profileId = id;

  const [tab, setTab] = useState("posts");
  const navigate = useNavigate();

  // 🔥 USER
  const {
    data: user,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["profile", profileId || "me"],
    queryFn: async () => {
      if (profileId) {
        return await getUserProfile(profileId);
      } else {
        const res = await getMyProfile();
        return res?.data?.user || null;
      }
    },
  });
  // 👇 هنا حطه
  // 🔥 هنا أهم جزء
  const userId = profileId || user?._id;

  // 🔥 POSTS
  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ["userPosts", userId],
    queryFn: () => getUserPosts(userId),
    enabled: !!userId, // 🔥 يمنع الغلط
  });

  // 🔥 SAVED (ليّا بس)
  const { data: savedData, isLoading: savedLoading } = useQuery({
    queryKey: ["savedPosts"],
    queryFn: getSavedPosts,
    enabled: isMyProfile,
  });

  const posts = postsData?.data?.posts || [];
  const saved = savedData?.data?.bookmarks || [];

  if (isLoading) return <ProfileSkeleton />;
  if (isError) return <p>Error</p>;

  return (
    <>
      <div className="w-[95%] sm:w-[90%] md:w-[85%] lg:w-[80%] mx-auto py-8">
        {/* 🔙 BACK BUTTON */}

        <button
          onClick={() => navigate(-1)}
          className=" inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-100 hover:shadow-md active:scale-95"
        >
          <FiArrowLeft size={18} />
          Back
        </button>

        <ProfileHeader
          user={user}
          posts={posts}
          saved={saved}
          isMyProfile={isMyProfile}
        />
        <ProfilePosts
          user={user}
          posts={posts}
          saved={saved}
          tab={tab}
          setTab={setTab}
          isMyProfile={isMyProfile}
          isLoading={tab === "posts" ? postsLoading : savedLoading}
        />
      </div>
    </>
  );
}
