export default function ProfileSkeleton() {
  return (
    <div className="w-[95%] sm:w-[90%] md:w-[85%] lg:w-[80%] mx-auto py-8 space-y-4 animate-pulse">
      {/* 🔙 Back button */}
      <div className="h-9 w-24 bg-slate-200 rounded-lg"></div>

      {/* 🔥 Cover */}
      <div className="h-40 bg-slate-200 rounded-2xl"></div>

      {/* 🔥 Avatar + name */}
      <div className="flex items-center gap-3 -mt-12 px-4">
        <div className="h-20 w-20 rounded-full bg-slate-300 border-4 border-white"></div>

        <div className="space-y-2">
          <div className="h-4 w-32 bg-slate-300 rounded"></div>
          <div className="h-3 w-24 bg-slate-200 rounded"></div>
        </div>
      </div>

      {/* 🔥 Tabs */}
      <div className="flex gap-3 px-4 mt-4">
        <div className="h-8 w-20 bg-slate-200 rounded-full"></div>
        <div className="h-8 w-20 bg-slate-200 rounded-full"></div>
      </div>

      {/* 🔥 Posts */}
      <div className="space-y-4 mt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 bg-slate-200 rounded-xl"></div>
        ))}
      </div>
    </div>
  );
}
