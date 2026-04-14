import { useState } from "react";
import { Users, Search, ArrowLeft, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";
import { useFollowUser } from "../Hooks/useFollowUser";

/* =========================
🔹 API FUNCTION
========================= */
const getSuggestions = async ({ pageParam = 1 }) => {
  const token = localStorage.getItem("userToken");

  const { data } = await axios.get(
    `https://route-posts.routemisr.com/users/suggestions?limit=10&page=${pageParam}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return data;
};

export default function SuggestedFriendsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  /* =========================
  🔹 FOLLOW MUTATION
  ========================= */
  const { mutate } = useFollowUser();

  /* =========================
  🔹 LOADING IDS
  ========================= */
  const [loadingIds, setLoadingIds] = useState([]);

  /* =========================
  🔹 REACT QUERY
  ========================= */
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: ["all-suggestions"],
      queryFn: getSuggestions,
      getNextPageParam: (lastPage) =>
        lastPage?.meta?.pagination?.nextPage || undefined,
    });

  /* =========================
  🔹 USERS
  ========================= */
  const users =
    data?.pages?.flatMap((page) => page?.data?.suggestions || []) || [];

  /* =========================
  🔹 SEARCH
  ========================= */
  const filteredUsers = users.filter(
    (user) =>
      user?.name && user.name.toLowerCase().includes(search.toLowerCase()),
  );

  /* =========================
  🔹 LOADING SCREEN
  ========================= */
  if (isLoading) {
    return <div className="p-5 text-center font-bold">Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-3.5">
      <main className="min-w-0">
        <div className="mx-auto max-w-4xl space-y-4">
          {/* 🔙 BACK */}
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Back to feed
          </button>

          {/* 📦 CARD */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            {/* HEADER */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-[#1877f2]" />
                <h1 className="text-xl font-extrabold text-slate-900">
                  All Suggested Friends
                </h1>
              </div>

              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                {filteredUsers.length}
              </span>
            </div>

            {/* 🔍 SEARCH */}
            <label className="relative mb-4 block">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                placeholder="Search by name or username..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#1877f2] focus:bg-white"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            {/* 👥 USERS */}
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredUsers.map((user) => {
                const isUserLoading = loadingIds.includes(user._id);

                return (
                  <article
                    key={user._id}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-center justify-between">
                      {/* USER */}
                      <div
                        onClick={() => navigate(`/profile/${user._id}`)}
                        className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 rounded-lg p-2 group transition"
                      >
                        <img
                          src={user.photo}
                          alt={user.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />

                        <div>
                          <p className="text-sm font-bold text-slate-900 group-hover:underline">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            @{user.username}
                          </p>
                        </div>
                      </div>
                      {/* FOLLOW */}
                      <button
                        onClick={() => {
                          e.stopPropagation();

                          setLoadingIds((prev) => [...prev, user._id]);

                          mutate(user._id, {
                            onSettled: () => {
                              setLoadingIds((prev) =>
                                prev.filter((id) => id !== user._id),
                              );
                            },
                          });
                        }}
                        disabled={isUserLoading}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 bg-[#e7f3ff] text-[#1877f2] hover:bg-[#d8ebff]"
                      >
                        <UserPlus size={13} />
                        {isUserLoading ? "Following..." : "Follow"}
                      </button>
                    </div>

                    {/* FOOTER */}
                    <div className="mt-2 text-[11px] font-semibold text-slate-500">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5">
                        {user.followersCount} followers
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* 🔄 LOAD MORE */}
            <button
              onClick={() => fetchNextPage()}
              disabled={!hasNextPage || isFetchingNextPage}
              className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold hover:bg-slate-100 disabled:opacity-60"
            >
              {isFetchingNextPage
                ? "Loading..."
                : hasNextPage
                  ? "Load more users"
                  : "No more users"}
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
