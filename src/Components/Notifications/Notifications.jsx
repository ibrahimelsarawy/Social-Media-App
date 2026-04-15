import axios from "axios";
import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCheck, MessageCircle, Heart, Repeat2 } from "lucide-react";
import { formatTimeAgo } from "../../utils/timeAgo";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { Helmet } from "react-helmet";

export default function Notifications() {
  const [activeTab, setActiveTab] = useState("all");
  const [, forceUpdate] = useState(0);
  const navigate = useNavigate();
  const token = localStorage.getItem("userToken");
  const queryClient = useQueryClient();

  const unreadCount = queryClient.getQueryData(["unreadNotifications"]) || 0;

  // ================= API =================
  const getNotifications = () =>
    axios.get(`https://route-posts.routemisr.com/notifications`, {
      params: {
        unread: activeTab === "unread" ? true : undefined,
        page: 1,
        limit: 50,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", activeTab],
    queryFn: getNotifications,
    refetchInterval: 10000, //
  });

  const notifications = data?.data?.data?.notifications || [];

  const filteredNotifications =
    activeTab === "all"
      ? notifications
      : notifications.filter((n) => !n.isRead);

  // ================= TIME UPDATE =================
  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate((prev) => prev + 1);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // ================= ACTIONS =================
  const markAsRead = async (id) => {
    // 🔥 1. تحديث فوري
    queryClient.setQueryData(["notifications", activeTab], (old) => {
      if (!old) return old;

      return {
        ...old,
        data: {
          ...old.data,
          data: {
            ...old.data.data,
            notifications: old.data.data.notifications.map((n) =>
              n._id === id ? { ...n, isRead: true } : n,
            ),
          },
        },
      };
    });

    // 🔥 2. نقص الكاونتر فورًا
    queryClient.setQueryData(["unreadNotifications"], (old) =>
      Math.max((old || 1) - 1, 0),
    );

    // 🔥 3. API
    try {
      await axios.patch(
        `https://route-posts.routemisr.com/notifications/${id}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (err) {
      // ❌ لو فشل → رجع
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  };
  const markAllAsRead = async () => {
    // 🔥 1. update فوري
    queryClient.setQueryData(["notifications", activeTab], (old) => {
      if (!old) return old;

      return {
        ...old,
        data: {
          ...old.data,
          data: {
            ...old.data.data,
            notifications: old.data.data.notifications.map((n) => ({
              ...n,
              isRead: true,
            })),
          },
        },
      };
    });

    // 🔥 2. صفر الكاونتر
    queryClient.setQueryData(["unreadNotifications"], 0);

    // 🔥 3. API
    try {
      await axios.patch(
        `https://route-posts.routemisr.com/notifications/read-all`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (err) {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  };
  // ================= UI =================
  return (
    <>
      <Helmet><title>Notifications | Route Posts</title></Helmet>
      <div className="mx-auto max-w-7xl px-3 py-3.5">
        <main className="min-w-0">
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm sm:rounded-2xl">
            {/* Header */}
            <div className="border-b border-slate-200 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
                    Notifications
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Realtime updates for likes, comments, shares, and follows.
                  </p>
                </div>

                <button
                  onClick={markAllAsRead}
                  disabled={notifications.length === 0}
                  className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-60 sm:w-auto"
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>
              </div>

              {/* Tabs */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                    activeTab === "all"
                      ? "bg-[#1877f2] text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  All
                </button>

                <button
                  onClick={() => setActiveTab("unread")}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold ${
                    activeTab === "unread"
                      ? "bg-[#1877f2] text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  Unread
                  <span className="bg-white text-[#1877f2] text-xs px-2 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-2 p-3 sm:p-4">
              {/* Loading */}
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-slate-100 animate-pulse rounded-xl"
                  />
                ))}

              {/* Empty */}
              {!isLoading && notifications.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-semibold text-slate-500">
                    No notifications yet.
                  </p>
                </div>
              )}
              {!isLoading && filteredNotifications.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-semibold text-slate-500">
                    {activeTab === "unread"
                      ? "You're all caught up 🎉"
                      : "No notifications yet."}
                  </p>
                </div>
              )}
              {/* Notifications */}
              {filteredNotifications.map((notif) => {
                const user = notif?.actor?.name || "Someone";
                const image =
                  notif?.actor?.photo ||
                  "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png";

                const isRead = notif?.isRead;

                let content = "";

                if (notif.type === "comment_post") {
                  content =
                    notif.entityType === "comment"
                      ? notif.entity?.content
                      : notif.entity?.topComment?.content || notif.entity?.body;
                }

                if (notif.type === "like_post" || notif.type === "share_post") {
                  content = notif.entity?.body;
                }

                const actionMap = {
                  like_post: "liked your post",
                  comment_post: "commented on your post",
                  share_post: "shared your post",
                };

                return (
                  <article
                    key={notif._id}
                    onClick={() => {
                      const postId =
                        notif?.entity?._id ||
                        notif?.entity?.post ||
                        notif?.entity?.postId;

                      if (!postId) {
                        queryClient.setQueryData(
                          ["notifications", activeTab],
                          (old) => {
                            if (!old) return old;

                            return {
                              ...old,
                              data: {
                                ...old.data,
                                data: {
                                  ...old.data.data,
                                  notifications:
                                    old.data.data.notifications.filter(
                                      (n) => n._id !== notif._id,
                                    ),
                                },
                              },
                            };
                          },
                        );

                        return;
                      }

                      navigate(`/postdetails/${postId}`);

                      //  Mark as read
                      if (!notif.isRead) {
                        markAsRead(notif._id);
                      }
                    }}
                    className={`cursor-pointer group relative flex gap-3 rounded-xl border p-3 transition sm:rounded-2xl sm:p-4 ${
                      isRead
                        ? "border-slate-200 bg-white hover:bg-slate-50"
                        : "border-[#dbeafe] bg-[#edf4ff]"
                    }`}
                  >
                    {/* Image */}
                    <div className="relative shrink-0">
                      <img
                        src={image}
                        alt={user}
                        className="h-11 w-11 rounded-full object-cover"
                      />

                      <span className="absolute -bottom-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white ring-2 ring-white">
                        {notif.type === "like_post" && (
                          <Heart className="text-rose-500 w-3 h-3" />
                        )}
                        {notif.type === "comment_post" && (
                          <MessageCircle className="text-[#1877f2] w-3 h-3" />
                        )}
                        {notif.type === "share_post" && (
                          <Repeat2 className="text-emerald-600 w-3 h-3" />
                        )}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between">
                        <p className="text-sm text-slate-800">
                          <span className="font-extrabold">{user}</span>{" "}
                          {actionMap[notif.type]}
                        </p>

                        <span className="text-xs text-slate-500">
                          {formatTimeAgo(notif.createdAt)}
                        </span>
                      </div>

                      {content && (
                        <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                          {content}
                        </p>
                      )}

                      <div className="mt-2 flex items-center gap-2">
                        {!isRead ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(notif._id);
                            }}
                            className="text-xs text-blue-600 font-bold cursor-pointer"
                          >
                            Mark as read
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                            <Check size={13} />
                            Read
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
