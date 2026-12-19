"use client"; // pointer events

import { useEffect, type RefObject } from "react";

/**
 * Magnetic hover: element shifts toward the cursor by writing --mx / --my.
 * Only runs on real mouse devices. k = pull strength.
 */
export function useMagnetic<T extends HTMLElement>(ref: RefObject<T | null>, k = 0.3) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return; // skip touch devices

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(); // element box
      el.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * k).toFixed(1) + "px"); // x offset from centre
      el.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * k).toFixed(1) + "px"); // y offset from centre
    };
    const leave = () => {
      el.style.setProperty("--mx", "0px"); // snap back
      el.style.setProperty("--my", "0px");
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref, k]);
}
