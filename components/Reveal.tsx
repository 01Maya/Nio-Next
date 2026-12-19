"use client"; // uses hooks, so it must run in the browser

import type { CSSProperties, ElementType, ReactNode } from "react";
import { useInView } from "@/hooks/useInView"; // tells us when the element is on screen

type Props = {
  as?: ElementType; // which HTML tag to render (div, p, ul …)
  variant?: "zoom" | "wipe"; // optional animation style; omit for a plain fade-up
  delay?: number; // delay in seconds before the animation starts
  className?: string; // extra class from the parent section
  children: ReactNode; // whatever should be revealed
};

export default function Reveal({ as: Tag = "div", variant, delay = 0, className, children }: Props) {
  const [ref, shown] = useInView<HTMLElement>(); // ref to watch + whether it has appeared
  const vars = { "--d": `${delay}s` } as CSSProperties; // delay read by the CSS transition

  // "wipe" hides its content with clip-path. Browsers report a fully clipped element as
  // "not visible", so the observer watches an UNCLIPPED outer wrapper instead,
  // and the clip-path animation runs on an inner element.
  if (variant === "wipe") {
    const inner = ["reveal-rv", "reveal-wipe", className, shown && "reveal-show"].filter(Boolean).join(" ");
    return (
      <>
        <style href="reveal" precedence="default">
          {css}
        </style>
        <Tag ref={ref}>
          <div className={inner} style={vars}>
            {children}
          </div>
        </Tag>
      </>
    );
  }

  const cls = [
    "reveal-rv", // base hidden state
    variant && `reveal-${variant}`, // adds reveal-zoom when requested
    className, // parent's own class (e.g. about-lead, products-card)
    shown && "reveal-show", // switches to the visible state
  ]
    .filter(Boolean) // drop false / undefined entries
    .join(" "); // build the final class string

  return (
    <>
      <style href="reveal" precedence="default">
        {css}
      </style>
      <Tag ref={ref} className={cls} style={vars}>
        {children}
      </Tag>
    </>
  );
}

/* ===================================================================
   Reveal styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* Default reveal: starts invisible and 26px lower, then fades up */
.reveal-rv {
  opacity: 0;                                              /* hidden at first */
  transform: translate3d(0, 26px, 0);                      /* pushed down 26px */
  transition: opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1),  /* fade in */
    transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);          /* slide up */
  transition-delay: var(--d, 0s);                          /* per-element delay set from React */
}
.reveal-rv.reveal-show {
  opacity: 1;                                              /* visible */
  transform: none;                                         /* back to natural position */
}

/* "wipe": revealed by a clip-path moving in from the right (used on the About photo) */
.reveal-rv.reveal-wipe {
  opacity: 1;
  transform: none;
  clip-path: inset(-10% -10% -10% 110%);                   /* fully clipped away */
  transition: clip-path 1.6s cubic-bezier(0.76, 0, 0.24, 1) var(--d, 0s);
}
.reveal-rv.reveal-wipe.reveal-show {
  clip-path: inset(-10%);                                  /* fully shown */
}

/* "zoom": rises 70px and scales from 92% (used on the product card and detail rows) */
.reveal-rv.reveal-zoom {
  transform: translate3d(0, 70px, 0) scale(0.92);
}
.reveal-rv.reveal-zoom.reveal-show {
  transform: none;
}

/* Reduced motion: show everything immediately */
@media (prefers-reduced-motion: reduce) {
  .reveal-rv,
  .reveal-rv.reveal-wipe,
  .reveal-rv.reveal-zoom {
    opacity: 1;
    transform: none;
    clip-path: none;
  }
}
`;
