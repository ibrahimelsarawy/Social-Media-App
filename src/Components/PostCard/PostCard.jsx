import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { HiDotsHorizontal } from "react-icons/hi";
import { FaLock, FaThumbsUp, FaUserFriends } from "react-icons/fa";
import { FaRegCommentDots } from "react-icons/fa6";
import { IoShareSocial } from "react-icons/io5";
import { FaEarthAfrica } from "react-icons/fa6";

import defaultAvatar from "../../assets/default-avatar.png";
import { AuthContext } from "../../Context/AuthContext";
import CommentsList from "../CommentsList/CommentsList";
import CommentCreation from "../CommentCreation/CommentCreation";
import { formatTimeAgo } from "../../utils/timeAgo";
import { FaBookmark } from "react-icons/fa";
import { FiEdit } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { useLikePost } from "../Hooks/useLikePost";
import { useBookmarkPost } from "../Hooks/useBookmarkPost";
import { usePostLikes } from "../Hooks/usePostLikes";
import LikesModal from "../LikesModal/LikesModal";
import { useEffect } from "react";
import { FaImage } from "react-icons/fa";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { useSavePost } from "./../Hooks/useSavePost";
import TopComment from "../TopComment/TopComment";
import CommentSkeleton from "../CommentSkeleton/CommentSkeleton";
import { useRef } from "react";
import { useSharePost } from "../Hooks/useSharePost";
import ShareModal from "./../ShareModal/ShareModal";

export default function PostCard({ post, isPostDetails = false }) {
  if (!post) return null;
  const { body, image, createdAt, user, _id, topComment } = post;
  const id = _id;
  const { name, photo, _id: userId } = user;
  if (!post || !post.user) return null;
  const [showComments, setShowComments] = useState(isPostDetails);
  const { userId: loggedUserId } = useContext(AuthContext);
  const [openMenu, setOpenMenu] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { mutate: toggleSave } = useSavePost();
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(body);
  const [newImage, setNewImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(image);
  const isProfilePost = body?.toLowerCase().includes("profile picture");
  const PLACEHOLDER_IMAGE = defaultAvatar;
  const menuRef = useRef(null);
  const sharedImage = post.sharedPost?.image || null;
  const [showShare, setShowShare] = useState(false);
  const [localShared, setLocalShared] = useState(false);
  const isFakeCaption = body === "." || body === "Sharing this great post 🔥";
  const hasImage = !!image || !!previewImage;
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false);
      }
    };

    if (openMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenu]);

  const likeTimeout = useRef({});
  const pendingLike = useRef({});
  const { mutate: toggleLike } = useLikePost(loggedUserId);

  const handleLike = () => {
    pendingLike.current[id] = true;

    if (likeTimeout.current[id]) {
      clearTimeout(likeTimeout.current[id]);
    }

    likeTimeout.current[id] = setTimeout(() => {
      toggleLike(id);
      delete pendingLike.current[id];
      delete likeTimeout.current[id];
    }, 400);
  };
  useEffect(() => {
    return () => {
      Object.values(likeTimeout.current).forEach(clearTimeout);
    };
  }, []);

  const privacyMap = {
    public: {
      icon: <FaEarthAfrica size={11} />,
      label: "Public",
    },
    following: {
      icon: <FaUserFriends size={11} />,
      label: "Followers",
    },
    only_me: {
      icon: <FaLock size={11} />,
      label: "Only me",
    },
  };

  const privacyData = privacyMap[post.privacy] || privacyMap.public;
  const isLiked = post?.likes?.includes(loggedUserId);
  const likesCount = post.likesCount ?? post.likes?.length ?? 0;
  const { mutate: toggleBookmark, isPending: isBookmarking } =
    useBookmarkPost();
  const queryClientSaved = useQueryClient();
  const { data: postDetailsData } = useQuery({
    queryKey: ["postDetails", id],
    queryFn: () =>
      axios.get(`https://route-posts.routemisr.com/posts/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      }),
    enabled: isPostDetails,
  });
  const cachedPost = postDetailsData?.data?.data;

  const isSaved = cachedPost?.bookmarked ?? post.bookmarked;
  const [localSaved, setLocalSaved] = useState(isSaved);
  useEffect(() => {
    setLocalSaved(isSaved);
  }, [isSaved]);
  const [showLikes, setShowLikes] = useState(false);
  const { data: likesData, isLoading: isLikesLoading } = usePostLikes(
    showLikes ? id : null,
  );
  const likes = likesData?.data?.data?.likes || []; //Comments
  function getPostComment() {
    return axios.get(`https://route-posts.routemisr.com/posts/${id}/comments`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
      params: { limit: 20 },
    });
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setNewImage(file);
    setPreviewImage(URL.createObjectURL(file));
  }

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["getPostComments", id],
    queryFn: getPostComment,
    enabled: showComments || isPostDetails,
  });
  // ================= DELETE =================
  function deletePost() {
    return axios.delete(`https://route-posts.routemisr.com/posts/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    });
  }

  const { mutate: deleteMutate } = useMutation({
    mutationFn: deletePost,

    //  OPTIMISTIC DELETE
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["posts"] });
      await queryClient.cancelQueries({ queryKey: ["userPosts"] });
      await queryClient.cancelQueries({ queryKey: ["savedPosts"] });

      //  HOME
      const postsQueries = queryClient.getQueriesData({
        queryKey: ["posts"],
      });

      postsQueries.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old?.pages) return old;

          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              posts: page.posts.filter((p) => p._id !== id),
            })),
          };
        });
      });

      // PROFILE
      const userPostsQueries = queryClient.getQueriesData({
        queryKey: ["userPosts"],
      });

      userPostsQueries.forEach(([key]) => {
        queryClient.setQueryData(key, (old) => {
          if (!old?.data?.posts) return old;

          return {
            ...old,
            data: {
              ...old.data,
              posts: old.data.posts.filter((p) => p._id !== id),
            },
          };
        });
      });

      // SAVED
      queryClient.setQueryData(["savedPosts"], (old) => {
        if (!old?.data?.bookmarks) return old;

        return {
          ...old,
          data: {
            ...old.data,
            bookmarks: old.data.bookmarks.filter((p) => p._id !== id),
          },
        };
      });
    },

    onError: () => {
      toast.error("Error ❌");
    },

    onSuccess: () => {
      toast.success("Post Deleted 👍");

      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });

      if (isPostDetails) {
        navigate("/");
      }
    },
  });
  // updateeeee
  function updatePost() {
    const formData = new FormData();

    formData.append("body", editedText?.trim() ? editedText : " ");
    if (newImage) {
      formData.append("image", newImage);
    }

    return axios.put(
      `https://route-posts.routemisr.com/posts/${id}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          "Content-Type": "multipart/form-data",
        },
      },
    );
  }

  const { mutate: updateMutate, isPending: isUpdating } = useMutation({
    mutationFn: updatePost,
    onSuccess: () => {
      toast.success("Updated ✅");

      setIsEditing(false);
      setNewImage(null);

      queryClient.invalidateQueries(["posts"]);
    },
  });
  const handleBookmark = () => {
    setLocalSaved((prev) => !prev);

    toggleBookmark(id, {
      onError: () => {
        // rollback لو السيرفر فشل
        setLocalSaved((prev) => !prev);
      },
    });

    setOpenMenu(false);
  };
  const commentsCount =
    data?.data?.data?.comments?.length ??
    post.commentsCount ??
    post.comments?.length ??
    0;

  const sharesCount = post.sharesCount ?? 0;
  const isBrokenShare = post.sharedPost === null;
  const { mutate: shareMutate, isPending: isSharing } = useSharePost();
  const handleGoToProfile = () => {
    const myId = JSON.parse(localStorage.getItem("userData"))?._id;

    if (post.user._id === myId) {
      navigate("/profile");
    } else {
      navigate(`/profile/${post.user._id}`);
    }
  };

  return (
    <>
      {showShare && (
        <ShareModal
          post={post}
          onClose={() => setShowShare(false)}
          onShared={() => setLocalShared(true)}
        />
      )}

      <article className="w-full max-w-full overflow-hidden sm:rounded-xl border border-slate-200 bg-white shadow-sm mb-4">
        {/* HEADER */}
        <div className="p-4 flex justify-between items-start">
          <div className="flex items-center gap-3">
            <img
              src={photo}
              onClick={() =>
                navigate(
                  String(userId) === String(loggedUserId)
                    ? "/profile"
                    : `/profile/${userId}`,
                )
              }
              className="h-11 w-11 rounded-full object-cover cursor-pointer"
            />
            <div className="min-w-0 flex-1">
              <Link
                to={
                  String(userId) === String(loggedUserId)
                    ? "/profile"
                    : `/profile/${userId}`
                }
                className="text-sm font-bold truncate hover:underline cursor-pointer"
              >
                {name}
              </Link>

              <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
                @{name} ·
                <span className="font-semibold">
                  {formatTimeAgo(createdAt)}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  {privacyData.icon}
                  {privacyData.label}
                </span>
              </div>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation(); // 👈 مهم
                setOpenMenu((prev) => !prev);
              }}
              className="rounded-full p-1.5 hover:bg-slate-100"
            >
              <HiDotsHorizontal size={18} />
            </button>

            {openMenu && (
              <div
                ref={menuRef}
                className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
              >
                {/* Save */}
                <button
                  onClick={handleBookmark}
                  disabled={isBookmarking}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold 
  ${localSaved ? "text-[#1877f2]" : "text-slate-700"} 
  hover:bg-slate-50 
  ${isBookmarking ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {isBookmarking ? (
                    <>
                      <span className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      <FaBookmark size={14} />
                      {localSaved ? "Unsave post" : "Save post"}
                    </>
                  )}
                </button>
                {/* Edit + Delete لو البوست بتاعك */}
                {loggedUserId === userId && !isProfilePost && (
                  <>
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setEditedText(body);
                        setPreviewImage(image);
                        setOpenMenu(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <FiEdit size={14} />
                      Edit post
                    </button>

                    <button
                      onClick={() => {
                        deleteMutate();
                        setOpenMenu(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <MdDelete size={14} />
                      Delete post
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        {/* BODY */}
        <div className="px-4">
          {isEditing && !isProfilePost ? (
            <div className="mt-3 space-y-3">
              <textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="min-h-[110px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1877f2] focus:ring-2"
              />

              {previewImage && (
                <img
                  src={previewImage}
                  className="w-full max-h-[400px] object-cover rounded-xl"
                />
              )}

              {!isProfilePost && (
                <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-[#1877f2] hover:text-[#166fe5]">
                  <FaImage size={16} />

                  <span>{hasImage ? "Change image" : "Upload image"}</span>

                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImageChange}
                  />
                </label>
              )}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedText(body);
                    setPreviewImage(image);
                    setNewImage(null);
                  }}
                  className="rounded-full border px-3 py-1.5 text-xs font-bold"
                >
                  Cancel
                </button>

                <button
                  onClick={() => updateMutate()}
                  disabled={isUpdating}
                  className="flex items-center gap-2 rounded-full bg-[#1877f2] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
                >
                  {isUpdating ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Saving...
                    </>
                  ) : (
                    "Save"
                  )}
                </button>
              </div>
            </div>
          ) : (
            typeof body === "string" &&
            body.trim() !== "" &&
            !isFakeCaption && (
              <p className="text-sm whitespace-pre-wrap mb-3">{body}</p>
            )
          )}

          {localSaved && (
            <div className=" mb-2.5 inline-flex items-center gap-1 rounded-full bg-[#e7f3ff] px-2.5 py-1 text-[11px] font-bold text-[#1877f2]">
              <FaBookmark size={12} />
              Saved
            </div>
          )}
        </div>
        {image && !isEditing && (
          <div className="border-y">
            <img
              src={image}
              className="w-full max-h-[500px] object-cover"
              onError={(e) => (e.target.src = PLACEHOLDER_IMAGE)}
            />
          </div>
        )}
        {post.sharedPost && (
          <div className="mx-4 my-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <div className="p-3">
              {/* 🔥 لو البوست الأصلي موجود */}
              {post.sharedPost ? (
                <>
                  {/* HEADER */}
                  <div className="mb-2 flex items-center gap-2">
                    <img
                      src={post.sharedPost.user?.photo}
                      className="h-9 w-9 rounded-full object-cover"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {post.sharedPost.user?.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        @{post.sharedPost.user?.username}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        navigate(`/postdetails/${post.sharedPost?._id}`)
                      }
                      className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#1877f2] hover:bg-[#e7f3ff]"
                    >
                      Original Post
                    </button>
                  </div>

                  {/* BODY */}
                  {post.sharedPost.body && (
                    <p className="whitespace-pre-wrap text-sm text-slate-800">
                      {post.sharedPost.body}
                    </p>
                  )}

                  {/* IMAGE */}
                  {sharedImage && (
                    <div className="mt-3 rounded-lg overflow-hidden bg-slate-100">
                      <img
                        src={sharedImage}
                        className="w-full max-h-[500px] object-contain"
                        onError={(e) => (e.target.src = PLACEHOLDER_IMAGE)}
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <img
                    src={defaultAvatar}
                    className="h-9 w-9 rounded-full object-cover opacity-60"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-500">
                      Post unavailable
                    </p>
                    <p className="text-xs text-slate-400">
                      This post is no longer available.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {/* IMAGE */}

        {/* STATS */}
        <div className="px-4 pb-2 pt-3 text-sm text-slate-500">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* 👍 LIKES */}
            <div className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1877f2] text-white">
                <FaThumbsUp size={10} />
              </span>

              <button className="font-semibold transition cursor-default">
                {likesCount} likes
              </button>
            </div>

            {/* 🔁 RIGHT SIDE */}
            <div className="flex flex-wrap items-center gap-2 text-xs sm:gap-3 sm:text-sm">
              {/* SHARES */}
              <span className="inline-flex items-center gap-1">
                <IoShareSocial size={13} />
                {sharesCount} shares
              </span>

              {/* 💬 COMMENTS */}
              <span
                onClick={() => setShowComments(true)}
                className="cursor-pointer hover:text-[#1877f2]"
              >
                {commentsCount} comments
              </span>

              {/* 🔍 VIEW DETAILS */}
              <button
                onClick={() => navigate(`/postdetails/${id}`)}
                className="rounded-md px-2 py-1 text-xs font-bold text-[#1877f2] hover:bg-[#e7f3ff]"
              >
                View details
              </button>
            </div>
          </div>
        </div>
        <div className="border-t mx-4 border-slate-200" />
        {/* ACTIONS */}
        <div className="grid grid-cols-3 p-1 text-sm ">
          <button
            onClick={handleLike}
            className={`flex items-center justify-center gap-1.5 rounded-md p-2 ${
              isLiked
                ? "bg-[#e7f3ff] text-[#1877f2]"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <FaThumbsUp />
            <span>{isLiked ? "Liked" : "Like"}</span>
          </button>
          <button
            onClick={() => setShowComments((prev) => !prev)}
            className="flex items-center justify-center gap-2 p-2 hover:bg-slate-100 rounded-md"
          >
            <FaRegCommentDots />
            Comment
          </button>

          <button
            onClick={() => {
              if (localShared) return;

              setShowShare(true);
            }}
            disabled={localShared}
            className={`flex items-center justify-center gap-2 p-2 rounded-md
    ${localShared ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-100"}`}
          >
            <IoShareSocial />
            {localShared ? "Shared" : "Share"}
          </button>
        </div>
        {/*  TOP COMMENT */}
        {!isPostDetails && !showComments && topComment && (
          <TopComment
            topComment={topComment}
            onViewAll={() => navigate(`/postdetails/${id}`)}
          />
        )}
        {/* COMMENTS */}
        {showComments && (
          <div className="border-t bg-[#f7f8fa] px-4 py-4">
            {isLoading ? (
              <div className="px-4 py-3">
                {[1, 2, 3].map((i) => (
                  <CommentSkeleton key={i} />
                ))}
              </div>
            ) : (
              <CommentsList
                comments={data?.data.data.comments || []}
                postOwnerId={user._id}
              />
            )}
            <CommentCreation postId={id} queryKey={["getPostComments", id]} />
          </div>
        )}
        <LikesModal
          isOpen={showLikes}
          onClose={() => setShowLikes(false)}
          likes={likes}
          isLoading={isLoading}
        />
      </article>
    </>
  );
}
