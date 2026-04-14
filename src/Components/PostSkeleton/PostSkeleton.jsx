export default function PostSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="h-10 w-10 rounded-full shimmer"></div>
        <div className="flex-1 space-y-2">
          <div className="h-3 w-24 shimmer rounded"></div>
          <div className="h-2 w-16 shimmer rounded"></div>
        </div>
      </div>

      {/* Text */}
      <div className="space-y-2 mb-3">
        <div className="h-3 shimmer rounded w-full"></div>
        <div className="h-3 shimmer rounded w-5/6"></div>
      </div>

      {/* Image */}
      <div className="h-48 shimmer rounded-xl"></div>

    </div>
  );
}