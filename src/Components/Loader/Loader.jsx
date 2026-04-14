import { Circles } from "react-loader-spinner";

export default function Loader() {
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      
      <div className="flex flex-col items-center gap-4">
        
        {/* Spinner */}
        <Circles
          height="60"
          width="60"
          color="#3b82f6"
          ariaLabel="loading"
        />

        {/* Text */}
        <p className="text-sm font-semibold text-white animate-pulse">
          Loading...
        </p>
      </div>

    </div>
  );
}