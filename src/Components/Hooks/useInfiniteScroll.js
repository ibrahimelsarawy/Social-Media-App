import { useRef, useCallback } from "react";

export const useInfiniteScroll = (callback, canLoad, loading) => {
  const observer = useRef(null);

  return useCallback(
    (node) => {
      if (loading || !canLoad) return;

      // افصل القديم
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          callback(); // هينفذ fetchNextPage
        }
      });

      if (node) observer.current.observe(node);
    },
    [callback, canLoad, loading]
  );
};