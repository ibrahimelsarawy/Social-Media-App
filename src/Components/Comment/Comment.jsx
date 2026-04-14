import defaultAvatar from "../../assets/default-avatar.png";
import { formatTimeAgo } from "../../utils/timeAgo";

export default function Comment({ topComment }) {
  const PLACEHOLDER_IMAGE = defaultAvatar;

  // 🔥 safe destructuring
  const creator = topComment?.commentCreator || {};

  return (
    <div className="px-0 py-2 border-t border-slate-200">
      <div className="flex gap-3">
        {/* Avatar */}
        <img
          alt="user"
          className="h-10 w-10 rounded-full object-cover"
          src={creator.photo || PLACEHOLDER_IMAGE}
          onError={(e) => {
            e.target.src = PLACEHOLDER_IMAGE;
          }}
        />

        <div className="flex flex-col flex-1">
          {/* Name */}
          <p className="text-sm font-semibold">
            {creator.name || "User"}
          </p>

          {/* Time */}
          <p className="text-xs text-slate-500">
            {formatTimeAgo(topComment?.createdAt)}
          </p>

          {/* Content */}
          {topComment?.content && (
            <p className="text-sm mt-1">{topComment.content}</p>
          )}

          {/* Image */}
          {topComment?.image && (
            <img
              src={topComment.image}
              className="mt-2 rounded-lg max-w-xs border"
              onError={(e) => (e.target.style.display = "none")}
            />
          )}
        </div>
      </div>
    </div>
  );
}