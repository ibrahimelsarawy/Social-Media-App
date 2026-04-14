import defaultAvatar from "../../assets/default-avatar.png";
import { HiDotsHorizontal } from "react-icons/hi";
import { formatTimeAgo } from "./../../utils/timeAgo";
import { useState, useContext } from "react";
import { FiEdit } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { AuthContext } from "../../Context/AuthContext";
import axios from "axios";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { FiImage } from "react-icons/fi";
import ConfirmModal from "../ConfirmModal/ConfirmModal";
import { FaSmile } from "react-icons/fa";
import { useRef } from "react";
import EmojiPicker from "emoji-picker-react";
import { IoSend } from "react-icons/io5";
import { useEffect } from "react";
import { useLikeComment } from "./../Hooks/useLikeComment";
import { useLikeReply } from "./../Hooks/useLikeReply";
import { ThumbsUp } from "lucide-react";

export default function CommentsList({ comments = [], postOwnerId }) {
  const hasComments = comments.length > 0;

  const [editingId, setEditingId] = useState(null);
  const [editedText, setEditedText] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingReplyId, setDeletingReplyId] = useState(null);
  const [updatingReplyId, setUpdatingReplyId] = useState(null);

  const [openCommentMenuId, setOpenCommentMenuId] = useState(null);

  const [replyImage, setReplyImage] = useState(null);
  const [replyPreview, setReplyPreview] = useState(null);
  const [showEmojiReply, setShowEmojiReply] = useState(false);
  const replyFileRef = useRef(null);
  const [editingReplyId, setEditingReplyId] = useState(null);
  const [editedReplyText, setEditedReplyText] = useState("");
  const [activeCommentId, setActiveCommentId] = useState(null);
  const [repliesCountMap, setRepliesCountMap] = useState({});
  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const { userId, userData } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const [openReplyMenuId, setOpenReplyMenuId] = useState(null);

  // ================= DELETE =================
  const { mutate: deleteComment } = useMutation({
    mutationFn: ({ commentId, postId }) =>
      axios.delete(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      ),

    onSuccess: (_, variables) => {
      toast.success("Deleted ✅");
      setDeletingId(null);

      queryClient.invalidateQueries({
        queryKey: ["getPostComments", variables.postId],
      });
    },

    onError: () => {
      setDeletingId(null);
      toast.error("Delete failed ❌");
    },
  });

  // ================= UPDATE =================
  const { mutate: updateMutate, isPending } = useMutation({
    mutationFn: ({ commentId, postId }) => {
      const formData = new FormData();

      formData.append("content", editedText);

      // ✅ لو في صورة جديدة
      if (newImage) {
        formData.append("image", newImage);
      }

      // ✅ لو المستخدم مسح الصورة
      if (!newImage && previewImage === null) {
        formData.append("image", ""); // 👈 حسب الـ API (جرب null أو "")
      }

      return axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );
    },

    onSuccess: (_, variables) => {
      toast.success("Updated ✅");

      setEditingId(null);
      setNewImage(null);
      setPreviewImage(null);

      queryClient.invalidateQueries({
        queryKey: ["getPostComments", variables.postId],
      });
    },
  });

  //Reply
  const { mutate: replyMutate, isPending: isReplying } = useMutation({
    mutationFn: ({ postId, commentId, content }) => {
      const formData = new FormData();

      if (content) formData.append("content", content);
      if (replyImage) formData.append("image", replyImage);

      return axios.post(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}/replies`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );
    },

    onSuccess: (_, variables) => {
      toast.success("Reply added 🔥");

      setReplyText("");
      setReplyImage(null);
      setReplyPreview(null);

      // ❌ متقفلش الريبل
      // setReplyingId(null);

      // ✅ ده المهم
      queryClient.invalidateQueries({
        queryKey: ["replies", variables.commentId],
      });
    },
    onError: (err) => {
      toast.error("Reply failed ❌");
    },
  });

  //Delete Reply

  const { mutate: deleteReply } = useMutation({
    mutationFn: ({ postId, replyId }) =>
      axios.delete(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${replyId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      ),

    onMutate: async ({ replyId }) => {
      setDeletingReplyId(replyId);

      await queryClient.cancelQueries(["replies", activeCommentId]);

      const previousReplies = queryClient.getQueryData([
        "replies",
        activeCommentId,
      ]);

      // 🔥 امسح من UI فورًا
      queryClient.setQueryData(["replies", activeCommentId], (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          data: {
            ...oldData.data,
            data: {
              ...oldData.data.data,
              replies: oldData.data.data.replies.filter(
                (r) => r._id !== replyId,
              ),
            },
          },
        };
      });

      return { previousReplies };
    },

    onError: (err, variables, context) => {
      // رجّع القديم لو حصل error
      queryClient.setQueryData(
        ["replies", activeCommentId],
        context.previousReplies,
      );

      setDeletingReplyId(null);
      toast.error("Delete failed ❌");
    },

    onSuccess: () => {},

    onSettled: () => {
      queryClient.invalidateQueries(["replies", activeCommentId]);
      setDeletingReplyId(null);
    },
  });

  //✅ 4. Update Reply API

  const { mutate: updateReply } = useMutation({
    mutationFn: ({ postId, replyId }) => {
      const formData = new FormData();
      formData.append("content", editedReplyText);

      return axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${replyId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );
    },

    onSuccess: (_, variables) => {
      toast.success("Updated ✏️");

      queryClient.invalidateQueries({
        queryKey: ["replies", activeCommentId], // 🔥 المهم
      });

      setEditingReplyId(null);
      setEditedReplyText("");
      setUpdatingReplyId(null);
    },

    onError: () => {
      toast.error("Update failed ❌");
      setUpdatingReplyId(null);
    },
  });
  //like Replies
  const { mutate: toggleLikeReply } = useLikeReply(userId, activeCommentId);

  //Get Replies
  const getReplies = (commentId, postId) => {
    return axios.get(
      `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}/replies`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
        params: {
          page: 1,
          limit: 10,
        },
      },
    );
  };

  const getRepliesCount = async (postId, commentId) => {
    const res = await axios.get(
      `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}/replies`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
        params: { page: 1, limit: 1 }, // 👈 مهم جدًا (performance)
      },
    );

    return {
      commentId,
      count: res.data.meta.pagination.total,
    };
  };
  const { mutate: toggleLikeComment } = useLikeComment(userId);
  useEffect(() => {
    const fetchAllCounts = async () => {
      if (!comments.length) return;

      const results = await Promise.all(
        comments.map((c) => getRepliesCount(c.post, c._id)),
      );

      const map = {};
      results.forEach((r) => {
        map[r.commentId] = r.count;
      });

      setRepliesCountMap(map);
    };

    fetchAllCounts();
  }, [comments]);
  const activeComment = comments.find((c) => c._id === activeCommentId);

  const postId = activeComment?.post?._id || activeComment?.post;

  const { data: repliesData, isLoading: isRepliesLoading } = useQuery({
    queryKey: ["replies", activeCommentId],
    queryFn: async () => {
      const activeComment = comments.find((c) => c._id === activeCommentId);
      const postId = activeComment?.post?._id || activeComment?.post;

      const res = await axios.get(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${activeCommentId}/replies`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
          params: { page: 1, limit: 10 },
        },
      );

      return res;
    },
    enabled: !!activeCommentId,
  });
  const replies = repliesData?.data?.data?.replies || [];
  const repliesCount = repliesData?.data?.meta?.pagination?.total || 0;

  useEffect(() => {
    if (repliesData && activeCommentId) {
      const total = repliesData.data.meta.pagination.total;

      setRepliesCountMap((prev) => ({
        ...prev,
        [activeCommentId]: total,
      }));
    }
  }, [repliesData]);

  const commentsCount = comments?.length || 0;
  return (
    <div className="px-4 py-3 bg-[#f7f8fa] ">
      {/* Empty */}
      {/* 🔥 COMMENTS HEADER */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
        <div className="flex items-center gap-2">
          <p className="text-sm font-extrabold tracking-wide text-slate-700">
            Comments
          </p>

          <span className="rounded-full bg-[#e7f3ff] px-2 py-0.5 text-[11px] font-bold text-[#1877f2]">
            {commentsCount}
          </span>
        </div>

        <select className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none ring-[#1877f2]/20 focus:border-[#1877f2] focus:bg-white focus:ring-2">
          <option value="relevant">Most relevant</option>
          <option value="newest">Newest</option>
        </select>
      </div>
      {!hasComments && (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center">
          {/* Icon */}
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#eef3ff] text-[#1877f2]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"></path>
            </svg>
          </div>

          {/* Title */}
          <p className="text-lg font-extrabold text-slate-800">
            No comments yet
          </p>

          {/* Subtitle */}
          <p className="mt-1 text-sm font-medium text-slate-500">
            Be the first to comment.
          </p>
        </div>
      )}

      {/* Comments */}
      {hasComments &&
        comments.map((c) => {
          const creator = c.commentCreator || {};
          const postId = c.post;
          const isCommentOwner = userId === creator._id;
          const isPostOwner = userId === postOwnerId;
          const canShowMenu = isCommentOwner || isPostOwner;

          return (
            <div key={c._id} className="relative flex items-start gap-2 mb-3">
              {/* Avatar */}
              <img
                src={creator.photo || defaultAvatar}
                className="mt-0.5 h-8 w-8 rounded-full object-cover"
                onError={(e) => (e.target.src = defaultAvatar)}
              />

              {/* Content */}
              <div className="min-w-0 flex-1">
                {/* Bubble */}
                <div className="relative w-full rounded-2xl bg-[#f0f2f5] px-3 py-2">
                  {" "}
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {creator.name || "User"}
                    </p>

                    <p className="text-xs text-slate-500">
                      @{creator.username || creator.name} ·{" "}
                      {formatTimeAgo(c.createdAt)}
                    </p>

                    {canShowMenu && (
                      <div className="absolute top-1 right-1">
                        <button
                          onClick={() =>
                            setOpenCommentMenuId((prev) =>
                              prev === c._id ? null : c._id,
                            )
                          }
                          className="rounded-full p-1 text-slate-500 hover:bg-slate-200"
                        >
                          <HiDotsHorizontal size={16} />
                        </button>

                        {openCommentMenuId === c._id && (
                          <div className="absolute right-0 z-20 mt-1 w-28 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                            {/* EDIT */}
                            {isCommentOwner && (
                              <button
                                onClick={() => {
                                  setEditingId(c._id);
                                  setEditedText(c.content);
                                  setOpenCommentMenuId(null);
                                }}
                                className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <FiEdit size={12} />
                                Edit
                              </button>
                            )}

                            {/* DELETE */}
                            <button
                              onClick={() => {
                                setDeleteTarget({
                                  commentId: c._id,
                                  postId: c.post,
                                });
                                setOpenCommentMenuId(null);
                              }}
                              className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              <MdDelete size={12} />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {/* EDIT MODE */}
                  {editingId === c._id ? (
                    <>
                      {(previewImage || c.image) && (
                        <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                          {/* TEXTAREA */}
                          <textarea
                            value={editedText}
                            onChange={(e) => setEditedText(e.target.value)}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-[#f0f2f5] px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-[#1877f2] focus:ring-2 focus:ring-[#1877f2]/20"
                            placeholder="Edit your comment..."
                          />

                          {/* IMAGE (current or new) */}
                          {(previewImage || c.image) && (
                            <div className="mt-2">
                              <img
                                src={previewImage || c.image}
                                className="max-w-[180px] rounded-lg border"
                              />
                            </div>
                          )}

                          {/* ACTIONS */}
                          <div className="grid grid-cols-2 items-center mt-3 gap-2">
                            {/* LEFT */}
                            <label className="flex items-center gap-1 text-xs cursor-pointer text-slate-500 hover:text-blue-600 overflow-hidden">
                              <FiImage />
                              <span className="truncate">Change photo</span>

                              <input
                                type="file"
                                hidden
                                onChange={(e) => {
                                  const file = e.target.files[0];
                                  if (!file) return;

                                  setNewImage(file);
                                  setPreviewImage(URL.createObjectURL(file));
                                }}
                              />
                            </label>

                            {/* RIGHT */}
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setEditingId(null)}
                                className="text-xs px-3 py-1 rounded-full border hover:bg-slate-100 shrink-0"
                              >
                                Cancel
                              </button>

                              <button
                                onClick={() =>
                                  updateMutate({
                                    commentId: c._id,
                                    postId: c.post,
                                  })
                                }
                                disabled={isPending}
                                className="text-xs px-3 py-1 rounded-full bg-[#1877f2] text-white hover:bg-[#166fe5] shrink-0"
                              >
                                {isPending ? "Saving..." : "Save"}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {c.content && (
                        <p className="mt-1 text-sm text-slate-800 whitespace-pre-wrap">
                          {c.content}
                        </p>
                      )}

                      {c.image && (
                        <img
                          src={c.image}
                          className="mt-2 rounded-lg max-w-[200px]"
                        />
                      )}
                    </>
                  )}
                </div>

                {/* ACTIONS */}
                <div className="mt-1.5 flex items-center justify-between px-1">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-semibold text-slate-400">
                      {formatTimeAgo(c.createdAt)}
                    </span>
                    {(() => {
                      const isLiked = c.likes?.includes(userId);
                      const likesCount = c.likesCount ?? c.likes?.length ?? 0;

                      return (
                        <button
                          onClick={() =>
                            toggleLikeComment({
                              postId: c.post?._id || c.post,
                              commentId: c._id,
                            })
                          }
                          className={`flex items-center gap-1.5 text-xs font-semibold transition-all duration-200 ${
                            isLiked
                              ? "text-[#1877f2] scale-105"
                              : "text-slate-500 hover:text-[#1877f2]"
                          }`}
                        >
                          <ThumbsUp
                            size={14}
                            className={`transition-all ${
                              isLiked ? "fill-[#1877f2]" : "fill-transparent"
                            }`}
                          />

                          <span>{isLiked ? "Liked" : "Like"}</span>

                          {likesCount > 0 && (
                            <span className="text-[11px] text-slate-400">
                              ({likesCount})
                            </span>
                          )}
                        </button>
                      );
                    })()}
                    <button
                      onClick={() => {
                        setActiveCommentId((prev) =>
                          prev === c._id ? null : c._id,
                        );
                        setReplyingId((prev) =>
                          prev === c._id ? null : c._id,
                        );
                      }}
                      className={`text-xs font-semibold transition-all duration-200 hover:underline flex items-center gap-1 ${
                        activeCommentId === c._id
                          ? "text-[#1877f2]"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      {activeCommentId === c._id ? (
                        <>Hide replies</>
                      ) : (
                        <>
                          Reply
                          {repliesCountMap[c._id] !== undefined &&
                            repliesCountMap[c._id] > 0 && (
                              <span className="text-[11px] text-[#65676b] font-medium">
                                ({repliesCountMap[c._id]})
                              </span>
                            )}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 🔥 REPLIES */}

                {activeCommentId === c._id && (
                  <div className="relative mt-2 ml-5 pl-4">
                    {/* LINE */}
                    <span className="absolute top-1 bottom-10 left-0 w-px bg-slate-300 rounded-full"></span>

                    {/* loading */}
                    {isRepliesLoading && (
                      <p className="text-xs text-slate-400">
                        Loading replies...
                      </p>
                    )}

                    {/* no replies */}
                    {!isRepliesLoading && replies.length === 0 && (
                      <p className="text-xs text-slate-500">No replies yet.</p>
                    )}

                    {/* replies */}
                    {replies.map((r) => {
                      const isReplyOwner = userId === r.commentCreator?._id;
                      const isPostOwner = userId === postOwnerId;
                      const canDelete = isReplyOwner || isPostOwner;
                      const canEdit = isReplyOwner;
                      return (
                        <div key={r._id} className="flex gap-2 mt-2">
                          {/* Avatar */}
                          <img
                            src={r.commentCreator?.photo || defaultAvatar}
                            className="h-7 w-7 rounded-full object-cover"
                          />

                          {/* Content */}
                          <div className="relative bg-[#f0f2f5] px-3 py-2 rounded-2xl w-full">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-xs font-bold text-slate-900">
                                  {r.commentCreator?.name}
                                </p>

                                <p className="text-[10px] text-slate-500">
                                  @{r.commentCreator?.username} ·{" "}
                                  {formatTimeAgo(r.createdAt)}
                                </p>
                              </div>

                              {/* 🔥 3 DOTS */}
                              {(canDelete || canEdit) && (
                                <div className="relative">
                                  <button
                                    onClick={() =>
                                      setOpenReplyMenuId((prev) =>
                                        prev === r._id ? null : r._id,
                                      )
                                    }
                                    className="rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                                  >
                                    <HiDotsHorizontal size={16} />
                                  </button>

                                  {openReplyMenuId === r._id && (
                                    <div className="absolute right-0 z-20 mt-1 w-28 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                                      {/* EDIT */}
                                      {canEdit && (
                                        <button
                                          onClick={() => {
                                            setEditingReplyId(r._id);
                                            setEditedReplyText(r.content);
                                            setOpenReplyMenuId(null);
                                          }}
                                          className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                                        >
                                          <FiEdit size={12} />
                                          Edit
                                        </button>
                                      )}

                                      {/* DELETE */}
                                      {canDelete && (
                                        <button
                                          onClick={() => {
                                            setDeletingReplyId(r._id);
                                            setOpenReplyMenuId(null);

                                            deleteReply({
                                              postId: c.post?._id || c.post,
                                              replyId: r._id,
                                            });
                                          }}
                                          disabled={deletingReplyId === r._id}
                                          className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition disabled:opacity-60"
                                        >
                                          {deletingReplyId === r._id ? (
                                            <>
                                              <span className="w-3 h-3 border-2 border-rose-600 border-t-transparent rounded-full animate-spin"></span>
                                              Deleting...
                                            </>
                                          ) : (
                                            <>
                                              <MdDelete
                                                size={14}
                                                className="shrink-0"
                                              />{" "}
                                              Delete
                                            </>
                                          )}
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {editingReplyId === r._id ? (
                              <>
                                <textarea
                                  value={editedReplyText}
                                  onChange={(e) =>
                                    setEditedReplyText(e.target.value)
                                  }
                                  className="mt-2 w-full rounded border p-1 text-sm"
                                />

                                <div className="flex gap-2 mt-2">
                                  <button
                                    onClick={() => setEditingReplyId(null)}
                                    className="text-xs px-2 py-1 border rounded"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => {
                                      setUpdatingReplyId(r._id); // 🔥 يبدأ اللودينج
                                      updateReply({
                                        postId: c.post?._id || c.post,
                                        replyId: r._id,
                                      });
                                    }}
                                    disabled={updatingReplyId === r._id}
                                    className="text-xs px-2 py-1 bg-blue-500 text-white rounded flex items-center justify-center min-w-[60px]"
                                  >
                                    {updatingReplyId === r._id ? (
                                      <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                    ) : (
                                      "Save"
                                    )}
                                  </button>
                                </div>
                              </>
                            ) : (
                              <>
                                {r.content && (
                                  <p className="text-sm mt-1 text-slate-800">
                                    {r.content}
                                  </p>
                                )}

                                {r.image && (
                                  <img
                                    src={r.image}
                                    className="mt-2 rounded-lg max-w-[150px]"
                                  />
                                )}

                                <div className="mt-1 flex items-center gap-4">
                                  <span className="text-[10px] text-slate-400">
                                    {formatTimeAgo(r.createdAt)}
                                  </span>

                                  {(() => {
                                    const isLiked = r.likes?.includes(userId);
                                    const likesCount =
                                      r.likesCount ?? r.likes?.length ?? 0;

                                    return (
                                      <button
                                        onClick={() =>
                                          toggleLikeReply({
                                            postId: c.post?._id || c.post,
                                            replyId: r._id,
                                          })
                                        }
                                        className={`flex items-center gap-1.5 text-[11px] font-semibold transition-all duration-200 ${
                                          isLiked
                                            ? "text-[#1877f2] scale-105"
                                            : "text-slate-500 hover:text-[#1877f2]"
                                        }`}
                                      >
                                        <ThumbsUp
                                          size={13}
                                          className={`transition-all ${
                                            isLiked
                                              ? "fill-[#1877f2]"
                                              : "fill-transparent"
                                          }`}
                                        />

                                        <span>
                                          {isLiked ? "Liked" : "Like"}
                                        </span>

                                        {likesCount > 0 && (
                                          <span className="text-[10px] text-slate-400">
                                            ({likesCount})
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })()}
                                </div>
                              </>
                            )}
                            {r.image && (
                              <img
                                src={r.image}
                                className="mt-2 rounded-lg max-w-[150px]"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* 🔥 REPLY BOX */}
                    {replyingId === c._id && (
                      <div className="mt-2">
                        <p className="text-[11px] font-semibold text-slate-500 mb-1">
                          Replying to {c.commentCreator?.name}
                        </p>

                        <div className="flex items-start gap-2">
                          {/* Avatar */}
                          <img
                            src={userData?.photo || defaultAvatar}
                            className="mt-0.5 h-7 w-7 rounded-full object-cover"
                          />

                          {/* Input Box */}
                          <div className="w-full rounded-2xl border border-slate-200 bg-[#f0f2f5] px-2.5 py-1.5 focus-within:border-[#c7dafc] focus-within:bg-white">
                            {/* Preview */}
                            {replyPreview && (
                              <div className="mb-2 relative w-fit">
                                <img
                                  src={replyPreview}
                                  className="max-w-[120px] rounded-lg border"
                                />
                                <button
                                  onClick={() => {
                                    setReplyPreview(null);
                                    setReplyImage(null);
                                    if (replyFileRef.current)
                                      replyFileRef.current.value = "";
                                  }}
                                  className="absolute -top-2 -right-2 bg-black/70 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                                >
                                  ✕
                                </button>
                              </div>
                            )}

                            {/* Textarea */}
                            <textarea
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="Write a reply..."
                              rows="1"
                              className="max-h-[120px] min-h-[38px] w-full resize-none bg-transparent px-2 py-1 text-xs leading-5 outline-none placeholder:text-slate-500"
                            />

                            {/* Actions */}
                            <div className="mt-1 flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                {/* Upload */}
                                <label className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-emerald-600">
                                  <FiImage size={14} />
                                  <input
                                    ref={replyFileRef}
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={(e) => {
                                      const file = e.target.files[0];
                                      if (!file) return;

                                      setReplyImage(file);
                                      setReplyPreview(
                                        URL.createObjectURL(file),
                                      );
                                    }}
                                  />
                                </label>

                                {/* Emoji */}
                                <div className="relative">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setShowEmojiReply((prev) => !prev)
                                    }
                                    className="inline-flex items-center justify-center rounded-full p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-amber-500"
                                  >
                                    <FaSmile size={14} />
                                  </button>

                                  {showEmojiReply && (
                                    <div className="absolute bottom-10 left-0 z-50">
                                      <EmojiPicker
                                        onEmojiClick={(emojiData) => {
                                          setReplyText(
                                            (prev) => prev + emojiData.emoji,
                                          );
                                        }}
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Send */}
                              <button
                                disabled={
                                  (!replyText.trim() && !replyImage) ||
                                  isReplying
                                }
                                onClick={() =>
                                  replyMutate({
                                    postId: c.post, // مهم
                                    commentId: c._id,
                                    content: replyText, // 🔥 دي اللي ناقصة
                                  })
                                }
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1877f2] text-white shadow-sm transition hover:bg-[#166fe5] disabled:cursor-not-allowed disabled:bg-[#9ec5ff] disabled:opacity-100"
                              >
                                {isReplying ? (
                                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                ) : (
                                  <IoSend size={14} />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Confirm Modal */}
              <ConfirmModal
                open={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                loading={deletingId === deleteTarget?.commentId}
                title="Confirm delete"
                message="Delete this comment?"
                confirmText="Delete"
                onConfirm={() => {
                  setDeletingId(deleteTarget.commentId);

                  deleteComment(deleteTarget, {
                    onSettled: () => {
                      setDeletingId(null);
                      setDeleteTarget(null);
                    },
                  });
                }}
              />
            </div>
          );
        })}
    </div>
  );
}
