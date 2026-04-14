export default function CommentSkeleton() {
  return (
    <div className="flex items-start gap-2 mb-3 animate-pulse">
      {/* Avatar */}
      <div className="h-9 w-9 rounded-full bg-slate-200"></div>

      {/* Content */}
      <div className="flex-1">
        <div className="rounded-2xl bg-slate-200 p-3">
          <div className="h-3 w-24 bg-slate-200 rounded mb-2"></div>
          <div className="h-3 w-40 bg-slate-200 rounded"></div>
        </div>
      </div>
    </div>
  );
}