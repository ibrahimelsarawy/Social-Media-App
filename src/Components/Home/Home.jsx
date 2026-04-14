import { useState, useMemo } from "react";
import { Helmet } from "react-helmet";
import { jwtDecode } from "jwt-decode";

import PostCard from "../PostCard/PostCard";
import PostCreation from "../PostCreation/PostCreation";
import Sidebar from "../Sidebar/Sidebar";
import MobileTabs from "../Sidebar/MobileTabs";
import PostSkeleton from "../PostSkeleton/PostSkeleton";
import SuggestedFriends from "../SuggestedFriends/SuggestedFriends";

import { useInfiniteScroll } from "./../Hooks/useInfiniteScroll";
import { usePosts } from "./../Hooks/usePosts";
import { useSavedPosts } from "./../Hooks/useSavedPosts";

export default function Home() {
  const [activeTab, setActiveTab] = useState("feed");
  const [showFriends, setShowFriends] = useState(false);

  const token = localStorage.getItem("userToken");

  // 🔐 decode safely
  let userId = null;
  try {
    const decoded = token ? jwtDecode(token) : null;
    userId = decoded?.user;
  } catch {
    userId = null;
  }

  // ================= POSTS =================
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePosts({ token, userId, activeTab });

  // ================= SAVED =================
  const {
    data: savedData,
    fetchNextPage: fetchSavedNext,
    hasNextPage: hasSavedNext,
    isFetchingNextPage: isFetchingSaved,
    isLoading: isSavedLoading,
  } = useSavedPosts(token, activeTab);
  const isMainLoading = activeTab === "saved" ? isSavedLoading : isLoading;
  // ================= DATA =================
  // 1️⃣ all posts
  const allPosts = useMemo(() => {
    return data?.pages?.flatMap((page) => page?.posts ?? []) ?? [];
  }, [data]);

  // 2️⃣ saved posts
  const savedPosts = useMemo(() => {
    return savedData?.pages?.flatMap((page) => page?.posts ?? []) ?? [];
  }, [savedData]);

  // 3️⃣ filter (my posts)
  const filteredPosts = allPosts;
  // 4️⃣ display
  const displayPosts = useMemo(() => {
    return activeTab === "saved" ? savedPosts : allPosts;
  }, [activeTab, savedPosts, allPosts]);
  // 5️⃣ clean (🔥 بعدهم كلهم)
  const cleanPosts = useMemo(() => {
    return displayPosts.filter((post) => post && (post._id || post.id));
  }, [displayPosts]);
  // ================= SCROLL =================
  const lastPostRef = useInfiniteScroll(
    activeTab === "saved" ? fetchSavedNext : fetchNextPage,
    activeTab === "saved" ? hasSavedNext : hasNextPage,
    isFetchingNextPage || isFetchingSaved,
  );

  // ================= ERROR =================
  if (isError) {
    return (
      <h1 className="text-center text-red-500">
        {error?.message || "Something went wrong"}
      </h1>
    );
  }

  return (
    <>
      <Helmet>
        <title>Home Page</title>
      </Helmet>

      <div className="mx-auto w-full max-w-7xl px-0 sm:px-3 py-3.5">
        <main className="min-w-0">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[240px_minmax(0,1fr)_300px]">
            {/* 🔥 SIDEBAR */}
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* 🔥 FEED */}
            <section className="space-y-4 w-full">
              <MobileTabs activeTab={activeTab} setActiveTab={setActiveTab} />

              {/* 🔥 MOBILE SUGGESTED BUTTON */}
              <div className="xl:hidden px-2">
                <button
                  onClick={() => setShowFriends((prev) => !prev)}
                  className="inline-flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm active:scale-[0.98] transition"
                >
                  <span className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-[#1877f2]"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                    </svg>
                    Suggested Friends
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                      10
                    </span>

                    <span className="text-xs font-bold text-[#1877f2]">
                      {showFriends ? "Hide" : "Show"}
                    </span>
                  </span>
                </button>
              </div>

              {/* 🔥 MOBILE FRIENDS LIST */}
              {showFriends && (
                <div className="xl:hidden mt-2 px-2">
                  <SuggestedFriends />
                </div>
              )}

              {/* 🔥 CREATE POST */}
              <PostCreation />

              {/* 🔥 LOADING */}
              {isMainLoading && cleanPosts.length === 0 && (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <PostSkeleton key={i} />
                  ))}
                </div>
              )}

              {/* 🔥 POSTS */}
              {!isMainLoading &&
                cleanPosts.map((post, index) => {
                  const isLast = index === cleanPosts.length - 1;

                  if (isLast) {
                    return (
                      <div ref={lastPostRef} key={post._id || post.id}>
                        <PostCard post={post} />
                      </div>
                    );
                  }

                  return <PostCard key={post._id || post.id} post={post} />;
                })}

              {/* 🔥 LOAD MORE */}
              {(isFetchingNextPage || isFetchingSaved) && (
                <>
                  <PostSkeleton />
                  <PostSkeleton />
                </>
              )}

              {/* 🔥 EMPTY SAVED */}
              {!isSavedLoading &&
                activeTab === "saved" &&
                savedPosts.length === 0 && (
                  <p className="text-center text-slate-400 py-4">
                    No saved posts yet 📌
                  </p>
                )}

              {/* 🔥 END */}
              {(activeTab === "saved"
                ? !hasSavedNext && savedPosts.length > 0
                : !hasNextPage && allPosts.length > 0) && (
                <p className="text-center text-slate-400 py-4">
                  You reached the end 🚀
                </p>
              )}
            </section>

            {/* 🔥 DESKTOP FRIENDS */}
            <div className="hidden xl:block">
              <SuggestedFriends />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
