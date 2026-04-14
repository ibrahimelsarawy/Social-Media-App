import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import Loader from "../Loader/Loader";
import PostCard from "../PostCard/PostCard";

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  function getPostDetails() {
    return axios.get(`https://route-posts.routemisr.com/posts/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    });
  }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["getSinglePosts", id],
    queryFn: getPostDetails,
    staleTime: 1000 * 50,
    refetchOnWindowFocus: false, // 🔥 يمنع ريكوستات زيادة
  });

  if (isLoading) return <Loader />;

if (isError || !data?.data?.post) {
  return (
    <div className="mx-auto max-w-2xl px-3 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-lg font-bold text-slate-700">
          Post not found
        </p>
        <p className="text-sm text-slate-500 mt-2">
          This post may have been deleted or is no longer available.
        </p>
      </div>
    </div>
  );
}

  const post = data?.data?.data?.post;

  return (
    <div className="mx-auto w-full max-w-3xl px-0 sm:px-3 py-3 space-y-4">
      {/* 🔙 Back */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* 📌 Post */}
      <PostCard post={post} isPostDetails={true} />
    </div>
  );
}
