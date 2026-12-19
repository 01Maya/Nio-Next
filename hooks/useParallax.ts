"use client"; // uses window / scroll

import { useEffect, useRef, type RefObject } from "react";

// true if the user asked their OS for reduced motion
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Calls cb(scrollY) once on mount and then on scroll / resize / load,
 * limited to one call per animation frame (smooth + cheap).
 */
export function useScrollFrame(cb: (scrollY: number) => void) {
  const cbRef = useRef(cb); // always holds the latest callback

  useEffect(() => {
    cbRef.current = cb; // keep it fresh after each render
  });

  useEffect(() => {
    let tick = 0; // pending animation-frame id (0 = none)

    const run = () => {
      tick = 0; // frame consumed
      cbRef.current(window.scrollY); // call user code with scroll position
    };
    const schedule = () => {
      if (!tick) tick = requestAnimationFrame(run); // at most one per frame
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule); // layout changes after images load
    run(); // initial call

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      if (tick) cancelAnimationFrame(tick);
    };
  }, []);
}

/**
 * Parallax: sets CSS variable --py (px) on the element depending on how far
 * its centre is from the viewport centre. k = strength.
 */
export function useParallax<T extends HTMLElement>(ref: RefObject<T | null>, k = 0.06) {
  useScrollFrame(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return; // skip when missing / reduced motion
    const r = el.getBoundingClientRect(); // element position
    const py = -(r.top + r.height / 2 - window.innerHeight / 2) * k; // distance from screen centre × strength
    el.style.setProperty("--py", py.toFixed(1) + "px"); // CSS reads var(--py)
  });
}
