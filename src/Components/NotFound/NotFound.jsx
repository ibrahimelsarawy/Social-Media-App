import { useNavigate } from "react-router-dom";
import { FaExclamationTriangle } from "react-icons/fa";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-[#f0f4ff] to-white px-4">
      
      <div className="text-center max-w-lg">
        
        {/* ICON */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-500 shadow-md">
          <FaExclamationTriangle size={30} />
        </div>

        {/* TITLE */}
        <h1 className="text-6xl font-extrabold text-slate-900 tracking-tight">
          404
        </h1>

        {/* SUBTITLE */}
        <p className="mt-3 text-xl font-bold text-slate-700">
          Oops! Page not found
        </p>

        {/* DESC */}
        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
          The page you are looking for doesn’t exist or has been moved.
          Try going back to the home page.
        </p>

        {/* BUTTONS */}
        <div className="mt-6 flex items-center justify-center gap-3">
          
          <button
            onClick={() => navigate("/")}
            className="rounded-xl bg-[#1877f2] px-5 py-2 text-sm font-bold text-white shadow hover:bg-[#166fe5] transition active:scale-95"
          >
            Go Home
          </button>

          <button
            onClick={() => navigate(-1)}
            className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 transition active:scale-95"
          >
            Go Back
          </button>

        </div>
      </div>
    </div>
  );
}