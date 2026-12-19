"use client"; // uses browser-only IntersectionObserver

import { useEffect, useRef, useState } from "react";

/**
 * Fires ONCE when an element becomes visible.
 * Usage: const [ref, shown] = useInView<HTMLDivElement>();
 */
export function useInView<T extends Element = HTMLDivElement>(threshold = 0.15) {
  const ref = useRef<T>(null); // attach this to the element to watch
  const [shown, setShown] = useState(false); // becomes true when 15% visible

  useEffect(() => {
    const el = ref.current; // the element
    if (!el) return; // nothing attached

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true); // mark as seen
            io.disconnect(); // stop watching (one-time reveal)
            break;
          }
        }
      },
      { threshold }, // how much must be visible
    );

    io.observe(el); // start watching
    return () => io.disconnect(); // cleanup
  }, [threshold]);

  return [ref, shown] as const; // tuple: [ref, boolean]
}
