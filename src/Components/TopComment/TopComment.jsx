import defaultAvatar from "../../assets/default-avatar.png";
import { formatTimeAgo } from "../../utils/timeAgo";

export default function TopComment({ topComment, onViewAll }) {
  const creator = topComment?.commentCreator || {};

  if (!topComment) return null;

  return (
    <div className="mx-4 mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
      
      {/* Title */}
      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
        Top Comment
      </p>

      {/* Comment */}
      <div className="flex items-start gap-2">
        
        {/* Avatar */}
        <img
          src={creator.photo || defaultAvatar}
          alt={creator.name || "user"}
          className="h-8 w-8 rounded-full object-cover"
          onError={(e) => (e.target.src = defaultAvatar)}
        />

        {/* Bubble */}
        <div className="min-w-0 flex-1 rounded-2xl bg-white px-3 py-2">
          
          {/* Name */}
          <p className="truncate text-xs font-bold text-slate-900">
            {creator.name || "User"}
          </p>

          {/* Content */}
          {topComment.content && (
            <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-700">
              {topComment.content}
            </p>
          )}
        </div>
      </div>

      {/* Button */}
      <button
        onClick={onViewAll}
        className="mt-2 text-xs font-bold text-[#1877f2] hover:underline"
      >
        View all comments
      </button>
    </div>
  );
}