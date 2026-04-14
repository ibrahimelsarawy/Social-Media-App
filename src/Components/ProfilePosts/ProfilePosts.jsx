import {
  FiFileText,
  FiBookmark,
  FiThumbsUp,
  FiRepeat,
  FiMessageCircle,
  FiClock,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import ProfilePostSkeleton from "../ProfilePostSkeleton/ProfilePostSkeleton";
import PostCard from "./../PostCard/PostCard";

export default function ProfilePosts({
  user,
  posts = [],
  saved = [],
  tab,
  setTab,
  isLoading,
  isMyProfile, // 👈 مهم جدا
}) {
  const navigate = useNavigate();

  // 👇 لو مش بروفايلي → دايمًا posts
  const currentData = isMyProfile ? (tab === "posts" ? posts : saved) : posts;

  const safeData = currentData || [];
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <section className="space-y-4 my-8">
      {/* 🔥 TABS (ليّا بس) */}
      {isMyProfile && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-white p-3 shadow-sm">
          <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setTab("posts")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold ${
                tab === "posts"
                  ? "bg-white text-blue-600 shadow"
                  : "text-gray-600"
              }`}
            >
              <FiFileText />
              My Posts
            </button>

            <button
              onClick={() => setTab("saved")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold ${
                tab === "saved"
                  ? "bg-white text-blue-600 shadow"
                  : "text-gray-600"
              }`}
            >
              <FiBookmark />
              Saved
            </button>
          </div>

          <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">
            {safeData.length}
          </span>
        </div>
      )}

      {/* POSTS */}
      <div className="space-y-3">
        {isLoading && safeData.length === 0
          ? Array.from({ length: 4 }).map((_, i) => (
              <ProfilePostSkeleton key={i} />
            ))
          : safeData.map((post) => (
              <PostCard key={post._id || post.id} post={post} />
            ))}
      </div>
      {/* EMPTY */}
      {!isLoading && safeData?.length === 0 && (
        <section className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            {/* 🔥 TITLE */}
            <p className="font-semibold text-slate-700 mb-1">
              {isMyProfile
                ? tab === "posts"
                  ? "Start sharing!"
                  : "No saved posts yet ⭐"
                : "Nothing here yet"}
            </p>

            {/* 🔥 DESCRIPTION */}
            <p className="mb-3">
              {isMyProfile
                ? tab === "posts"
                  ? "Create your first post and let people see it 🚀"
                  : "Posts you save will appear here."
                : "This user hasn’t posted anything yet."}
            </p>

            {/* 🔥 BUTTON (بس في حالتك انت + posts بس) */}
            {isMyProfile && tab === "posts" && (
              <button
                onClick={() => navigate("/")} // أو افتح create modal
                className="inline-flex items-center justify-center rounded-full bg-[#1877f2] px-4 py-2 text-xs font-bold text-white hover:bg-[#166fe5]"
              >
                Create Post
              </button>
            )}
          </div>
        </section>
      )}
    </section>
  );
}
