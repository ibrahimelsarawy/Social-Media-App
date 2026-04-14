import { useState } from "react";
import { IoClose } from "react-icons/io5";
import { useSharePost } from "../Hooks/useSharePost";
import { toast } from "react-toastify";

export default function ShareModal({ post, onClose, onShared }) {
  const [text, setText] = useState("");
  const { mutate: shareMutate, isPending } = useSharePost();
  const isDisabled = isPending; // 🔥 بس

  const handleShare = () => {
  console.log("share clicked 🔥");

  shareMutate(
    {
      postId: post._id,
      body: text.trim() || null, // 👈 مهم جدًا
    },
    {
      onSuccess: () => {
        toast.success("Post shared successfully ✅");
        onShared();
        onClose();
      },
      onError: (err) => {
        if (err.response?.status === 409) {
          toast.error("You have already shared this post 🔁");
        } else {
          toast.error("Something went wrong ❌");
        }
      },
    }
  );
};

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="w-full max-w-[560px] rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h4 className="text-base font-extrabold text-slate-900">
            Share post
          </h4>

          <button
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <IoClose size={18} />
          </button>
        </div>

        {/* BODY */}
        <div className="space-y-3 p-4">
          {/* TEXTAREA */}
          <textarea
            placeholder="Say something about this..."
            rows="3"
            maxLength="500"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1877f2] focus:ring-2 focus:ring-[#1877f2]/20"
          />

          {/* ORIGINAL POST PREVIEW */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <img
                src={post.user?.photo}
                className="h-8 w-8 rounded-full object-cover"
              />

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {post.user?.name}
                </p>
                <p className="truncate text-xs font-semibold text-slate-500">
                  @{post.user?.username}
                </p>
              </div>
            </div>

            {post.body && (
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
                {post.body}
              </p>
            )}

            {post.image && (
              <img
                src={post.image}
                className="mt-2 rounded-lg max-h-[250px] object-cover w-full"
              />
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-4 py-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>

          <button
            onClick={handleShare}
            disabled={isDisabled}
            className="inline-flex items-center rounded-lg bg-[#1877f2] px-4 py-2 text-sm font-bold text-white hover:bg-[#166fe5] disabled:opacity-60"
          >
            {isPending ? "Sharing..." : "Share now"}
          </button>
        </div>
      </div>
    </div>
  );
}
