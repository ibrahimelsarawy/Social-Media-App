import { FiCamera, FiMaximize2, FiUserPlus } from "react-icons/fi";
import { useUploadPhoto } from "../Hooks/useUploadPhoto";
import { useRef, useState } from "react";
import ImageCropModal from "../ImageCropModal/ImageCropModal";
import AboutCard from "../AboutCard/AboutCard";
import StatsCards from "../StatsCards/StatsCards";
import ProfileStatsFollowers from "../ProfileStatsFollowers/ProfileStatsFollowers";
import { useFollowUser } from "./../Hooks/useFollowUser";
import { useEffect } from "react";
import { FaCheck } from "react-icons/fa";

export default function ProfileHeader({
  user,
  saved = [],
  posts = [],
  isMyProfile,
  tab,
}) {
  const myId = localStorage.getItem("userId");

  const isFollowing =
    user?.followers?.some((f) => {
      const id = f._id || f;
      return id?.toString() === myId?.toString();
    }) || false;
  const { mutate: followUser, isLoading } = useFollowUser();
  const handleFollow = () => {
    setLocalFollow((prev) => !prev); // 🔥 UI فوري
    followUser(user._id); // 🔥 API
  };

  const [selectedFile, setSelectedFile] = useState(null);
  const [type, setType] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showCrop, setShowCrop] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const { mutate } = useUploadPhoto();
  const profileRef = useRef(null);
  const coverRef = useRef(null);

  const handleUpload = (file, type) => {
    if (!file) return;

    const formData = new FormData();

    if (type === "profile") formData.append("photo", file);
    if (type === "cover") formData.append("coverPhoto", file);

    setIsUploading(true);

    mutate(formData, {
      onSuccess: () => setIsUploading(false),
      onError: () => setIsUploading(false),
    });
  };

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm mt-5">
        {/* COVER */}
        <div className="relative h-48 bg-[linear-gradient(112deg,#0f172a_0%,#1e3a5f_36%,#2b5178_72%,#5f8fb8_100%)]">
          {isMyProfile && (
            <label className="absolute right-3 top-3 bg-black/50 text-white px-3 py-1 rounded-lg text-xs cursor-pointer">
              <FiCamera size={14} />
              <input
                type="file"
                className="hidden"
                ref={coverRef}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;

                  setSelectedFile(file);
                  setSelectedImage(URL.createObjectURL(file));
                  setType("cover");
                  setShowCrop(true);
                }}
              />
            </label>
          )}
        </div>

        {/* HEADER */}
        <div className="relative -mt-14 px-3 pb-5 sm:px-5">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-white/70 bg-white/95 p-4">
            {/* USER */}
            <div className="flex items-end gap-3">
              <div className="relative">
                <img
                  src={user?.photo}
                  className="h-20 w-20 rounded-full border-4 border-white object-cover shadow-sm sm:h-24 sm:w-24"
                />

                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
                    <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  </div>
                )}
                {/* upload profile (بس لنفسي) */}
                {isMyProfile && (
                  <label className="absolute bottom-1 right-1 bg-blue-600 text-white p-2 rounded-full cursor-pointer">
                    <FiCamera size={14} />
                    <input
                      type="file"
                      className="hidden"
                      ref={profileRef}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (!file) return;

                        setSelectedFile(file);
                        setSelectedImage(URL.createObjectURL(file));
                        setType("profile");
                        setShowCrop(true);
                      }}
                    />
                  </label>
                )}

                {/* zoom */}
                <button
                  onClick={() => setPreviewImage(user?.photo)}
                  className="absolute bottom-1 left-1 bg-white p-2 rounded-full shadow"
                >
                  <FiMaximize2 size={14} />
                </button>
              </div>

              <div>
                <p className="text-xl font-black text-slate-900 sm:text-2xl">
                  {user?.name}
                </p>
                <p className="text-sm font-semibold text-slate-500 sm:text-base">
                  @{user?.username}
                </p>
              </div>
            </div>

            {/* BUTTON / STATS */}
            <div className="flex items-center gap-3">
              {/* صفحتي */}
              {isMyProfile && <ProfileStatsFollowers user={user} />}

              {/* يوزر تاني */}
              {!isMyProfile && (
                <button
                  onClick={() => followUser(user._id)}
                  disabled={isLoading}
                  className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition-all duration-200 ${
                    isFollowing
                      ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      : "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md hover:from-blue-600 hover:to-blue-700 hover:shadow-lg"
                  } ${isLoading ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                  {isLoading ? (
                    <>
                      {/* 🔄 Spinner */}
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Processing...
                    </>
                  ) : isFollowing ? (
                    <>
                      <FaCheck className="text-xs" />
                      Following
                    </>
                  ) : (
                    <>
                      <FiUserPlus />
                      Follow
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM (بس لنفسي) */}
        {isMyProfile && (
          <div className="p-5 grid gap-4 lg:grid-cols-[2fr_1fr]">
            <AboutCard user={user} />

            <StatsCards
              className="rounded-2xl border border-[#dbeafe] bg-[#f6faff] px-4 py-3 transition hover:shadow-sm"
              postsCount={posts.length}
              savedCount={saved.length}
            />
          </div>
        )}
      </section>

      {/* Crop */}
      {showCrop && (
        <ImageCropModal
          image={selectedImage}
          onClose={() => setShowCrop(false)}
          onSave={() => {
            handleUpload(selectedFile, type);
            setShowCrop(false);
          }}
        />
      )}

      {/* Preview */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            className="max-h-[90%] max-w-[90%] rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />

          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-5 right-5 text-white text-2xl"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
