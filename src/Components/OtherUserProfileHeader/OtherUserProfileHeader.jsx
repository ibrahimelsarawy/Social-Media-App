import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useFollow } from "../Hooks/useFollow";

export default function OtherUserProfileHeader({ user }) {
  const navigate = useNavigate();

  const { mutate: toggleFollow, isLoading } = useFollow(
    user?._id,
    user?.isFollowing,
  );

  return (
    <div className="space-y-4">
      {/* 🔙 Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
      >
        <FiArrowLeft />
        Back
      </button>

      {/* 🧾 Profile Card */}
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {/* Cover */}
        <div className="h-48 bg-gradient-to-r from-slate-900 to-blue-400"></div>

        {/* Content */}
        <div className="relative -mt-14 px-5 pb-5">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-white p-4 shadow">
            {/* LEFT: Avatar + Name */}
            <div className="flex items-end gap-3">
              <img
                src={user?.photo}
                className="h-24 w-24 rounded-full border-4 border-white object-cover"
              />

              <div>
                <p className="text-xl font-bold">{user?.name}</p>
                <p className="text-sm text-gray-500">@{user?.username}</p>
              </div>
            </div>

            {/* RIGHT: Follow Button */}
            <button
              onClick={() => toggleFollow()}
              disabled={isLoading}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
                user?.isFollowing
                  ? "bg-gray-200 text-gray-800"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {isLoading
                ? "Loading..."
                : user?.isFollowing
                  ? "Unfollow"
                  : "Follow"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
