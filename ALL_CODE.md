# NIO Next.js — all source code (CSS lives inside each TSX file)

## `app/layout.tsx`

```tsx
import type { Metadata, Viewport } from "next"; // types for page metadata
import "./globals.css"; // ONLY global styles (tokens, reset, base elements)

// <title> and <meta name="description">
export const metadata: Metadata = {
  title: "NIO — Limitless",
  description:
    "Premium minimal landing page for NIO electric vehicles. Cinematic dark hero with the word LIMITLESS behind a graphite SUV, an About section and a Products carousel with ES, EC and ET tabs.",
};

// responsive meta viewport (viewport-fit=cover = draw under phone notch)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-loading="1" locks scrolling until <Loader /> removes it
    <html lang="en" data-loading="1" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" /> {/* speed up font fetch */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Manrope font, weights 300–700 */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body> {/* the page */}
    </html>
  );
}

```

## `app/page.tsx`

```tsx
// Page = just the sections in order. Each section owns its own file + CSS module.
import About from "@/components/About"; // white "About NIO" sheet
import DetailsRows from "@/components/DetailsRows"; // "Crafted down to the last detail" tiles
import Footer from "@/components/Footer"; // black footer
import Hero from "@/components/Hero"; // LIMITLESS hero
import Loader from "@/components/Loader"; // intro loading screen
import Nav from "@/components/Nav"; // fixed header + mobile menu + progress bar
import Products from "@/components/Products"; // tabs + model carousel

export default function Page() {
  return (
    <>
      <Loader /> {/* 1. intro screen (covers everything, then slides away) */}
      <Nav /> {/* 2. fixed navigation */}
      <main>
        <Hero /> {/* 3. hero */}
        <About /> {/* 4. about + "Our Power" */}
        <Products /> {/* 5. products */}
        <DetailsRows /> {/* 6. design details */}
      </main>
      <Footer /> {/* 7. footer */}
    </>
  );
}

```

## `app/globals.css`

```css
/* =====================================================================
   globals.css  —  ONLY global rules live here.
   Section/component styles are in components/*.module.css
   ===================================================================== */

/* ---- 1. Design tokens (CSS variables used by every section) ---- */
:root {
  --pad: clamp(18px, 2.5vw, 48px);                         /* side padding that scales with screen width */
  --gutter: max(var(--pad), calc((100vw - 1680px) / 2));   /* keeps content inside a 1680px column on huge screens */
  --ink: #0c0c0c;                                          /* main dark colour (text, buttons, footer bg) */
  --mute: #55555a;                                         /* muted grey text */
  --bg: #fff;                                              /* page background */
  --card: #e2e3e7;                                         /* light grey card background */
  box-sizing: border-box;                                  /* root uses border-box sizing */
  padding-top: env(safe-area-inset-top, 0px);              /* phone notch safe area (top) */
  padding-bottom: env(safe-area-inset-bottom, 0px);        /* phone home-bar safe area (bottom) */
}

/* ---- 2. Reset ---- */
html {
  scroll-behavior: smooth;                                 /* anchor links (#about …) scroll smoothly */
  scroll-padding-top: env(safe-area-inset-top, 0px);       /* anchors don't hide under the notch */
}
*,
*::before,
*::after {
  box-sizing: inherit;                                     /* every element inherits border-box */
}

/* ---- 3. Base elements ---- */
body {
  margin: 0;                                               /* remove default browser margin */
  background: var(--bg);                                   /* white page */
  color: var(--ink);                                       /* near-black text */
  font-family: Manrope, system-ui, sans-serif;             /* Manrope (loaded in layout.tsx) with system fallback */
  -webkit-font-smoothing: antialiased;                     /* crisper text on macOS/iOS */
  overflow-x: hidden;                                      /* never scroll sideways */
}
a {
  color: inherit;                                          /* links take the surrounding text colour */
  text-decoration: none;                                   /* no underline by default */
}
button {
  font: inherit;                                           /* buttons use page font */
  color: inherit;                                          /* …and page colour */
  cursor: pointer;                                         /* hand cursor */
}

/* Shared heading look (About h2, Details h2, Future h3) */
h2 {
  margin: 0;
  font-size: clamp(22px, 1.9vw, 30px);
  font-weight: 500;
  letter-spacing: -0.01em;
}
h3 {
  margin: 0;
  font-size: clamp(18px, 1.55vw, 24px);
  font-weight: 500;
  line-height: 1.3;
}

/* ---- 4. Keyboard focus ring for every focusable element ---- */
:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

/* ---- 5. Loader lock: <html data-loading> blocks scrolling until Loader.tsx removes it ---- */
html[data-loading] {
  overflow: hidden;
}

/* ---- 6. Accessibility: users who prefer reduced motion get no animations/transitions ---- */
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}

```

## `hooks/useInView.ts`

```ts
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

```

## `hooks/useParallax.ts`

```ts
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

```

## `hooks/useMagnetic.ts`

```ts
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

```

## `components/Container.tsx`

```tsx
import type { ReactNode } from "react";

/** Max-width wrapper shared by several sections. */
export default function Container({ children }: { children: ReactNode }) {
  return (
    <>
      {/* styles for this component, hoisted to <head> once */}
      <style href="container" precedence="default">
        {css}
      </style>
      <div className="container">{children}</div> {/* just a centred div */}
    </>
  );
}

/* ===================================================================
   Container styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* Centres content and caps its width (used by About, Products, Details) */
.container {
  max-width: 1680px;   /* never wider than 1680px */
  margin: 0 auto;      /* centre horizontally */
}
`;

```

## `components/Reveal.tsx`

```tsx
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

```

## `components/SplitText.tsx`

```tsx
"use client"; // needs IntersectionObserver

import { Fragment, type CSSProperties } from "react";
import { useInView } from "@/hooks/useInView";
type Props = {
  text: string; // use "|" to force a line break
  as?: "h2" | "h3"; // heading level
};

export default function SplitText({ text, as: Tag = "h2" }: Props) {
  const [ref, shown] = useInView<HTMLHeadingElement>(); // fires when heading is visible
  let i = 0; // running word index across all lines (drives the stagger delay)

  return (
    <>
      <style href="splittext" precedence="default">
        {css}
      </style>
      <Tag
        ref={ref}
        className={`splittext-split${shown ? " " + "splittext-show" : ""}`} // adds .show when visible
        aria-label={text.split("|").join(" ")} // screen readers get the plain sentence
      >
        {text.split("|").map((line, li) => (
          // one <span> per line
          <span key={li} className="splittext-line" aria-hidden="true">
            {line.split(" ").map((word) => {
              const idx = i++; // take the next index
              return (
                <Fragment key={idx}>
                  <span className="splittext-mask">
                    {/* --i is read by the CSS transition-delay */}
                    <span className="splittext-word" style={{ "--i": idx } as CSSProperties}>
                      {word}
                    </span>
                  </span>{" "}
                  {/* space between words */}
                </Fragment>
              );
            })}
          </span>
        ))}
      </Tag>
    </>
  );
}

/* ===================================================================
   SplitText styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* Word-by-word masked heading reveal */
.splittext-split .splittext-mask {
  display: inline-block;
  vertical-align: top;
  overflow: hidden;            /* hides the word while it sits below the line */
  padding-bottom: 0.16em;      /* room for descenders (g, y, p) */
  margin-bottom: -0.16em;      /* cancel that padding's effect on layout */
}
.splittext-split .splittext-word {
  display: inline-block;
  transform: translateY(112%) rotate(5deg);   /* starts below the mask, slightly tilted */
  transform-origin: left bottom;
  transition: transform 1.15s cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: calc(var(--i) * 70ms);    /* each word starts 70ms after the previous */
}
.splittext-split.splittext-show .splittext-word {
  transform: none;                            /* slides up into place */
}
.splittext-split .splittext-line {
  display: block;                             /* each "|" segment is its own line */
}

@media (prefers-reduced-motion: reduce) {
  .splittext-split .splittext-word {
    transform: none;
  }
}
`;

```

## `components/CountUp.tsx`

```tsx
"use client"; // uses state + effects

import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";

type Props = {
  to: number; // final number
  suffix?: string; // "+" or "K"
};

export default function CountUp({ to, suffix = "" }: Props) {
  const [ref, shown] = useInView<HTMLElement>(); // start when visible
  const [val, setVal] = useState(0); // number currently displayed

  useEffect(() => {
    if (!shown) return; // wait until on screen
    const t0 = performance.now(); // animation start time
    let raf = 0; // requestAnimationFrame id (for cleanup)

    const frame = (now: number) => {
      const p = Math.min((now - t0) / 1600, 1); // progress 0 → 1 over 1.6 seconds
      setVal(Math.round(to * (1 - Math.pow(1 - p, 4)))); // ease-out curve
      if (p < 1) raf = requestAnimationFrame(frame); // keep going until finished
    };
    raf = requestAnimationFrame(frame); // kick off

    return () => cancelAnimationFrame(raf); // stop if unmounted
  }, [shown, to]);

  return <b ref={ref}>{shown ? `${val}${suffix}` : "0"}</b>; // styled by the parent (.counters b)
}

```

## `components/PillButton.tsx`

```tsx
"use client"; // uses a ref + pointer events

import { useRef, type ReactNode } from "react";
import { useMagnetic } from "@/hooks/useMagnetic"; // pointer-follow effect
type Props = {
  href: string; // where the link goes (#section or URL)
  children: ReactNode; // button label
};

export default function PillButton({ href, children }: Props) {
  const ref = useRef<HTMLAnchorElement>(null); // handle to the <a>
  useMagnetic(ref, 0.3); // 0.3 = how strongly it follows the cursor

  return (
    <>
      <style href="pill" precedence="default">
        {css}
      </style>
      <a ref={ref} className="pill" href={href}>
        {children}
        <i className="pill-icon">
          {/* right arrow */}
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </i>
      </a>
    </>
  );
}

/* ===================================================================
   PillButton styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* Black rounded call-to-action with a white arrow circle */
.pill {
  display: inline-flex;
  align-items: center;
  gap: 18px;                                   /* space between label and arrow circle */
  padding: 5px 5px 5px 20px;
  border-radius: 999px;                        /* fully rounded */
  background: var(--ink);
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);   /* magnetic offset from useMagnetic */
  transition: background 0.4s, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.pill:hover {
  background: #2b2b2d;
  transform: translate3d(var(--mx, 0px), calc(var(--my, 0px) - 2px), 0); /* lifts 2px while staying magnetic */
}
.pill-icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #fff;
  color: var(--ink);
  transition: transform 0.45s;
}
.pill:hover .pill-icon {
  transform: translateX(2px);                  /* arrow nudges right on hover */
}
`;

```

## `components/Logo.tsx`

```tsx
type Props = {
  width?: number; // pixel width
  height?: number; // pixel height
  className?: string; // optional class from the parent
};

/** NIO mark. fill="currentColor" means it copies the parent's text colour. */
export default function Logo({ width = 28, height = 24, className }: Props) {
  return (
    <svg className={className} viewBox="0 0 40 34" width={width} height={height} fill="currentColor" aria-hidden="true">
      {/* the arch */}
      <path d="M3 22C3 11 11 3 20 3s17 8 17 19h-6.5C30.5 14.5 25.8 9.5 20 9.5S9.5 14.5 9.5 22H3Z" />
      {/* the slash */}
      <path d="M6 27.5 34 15.5l1.6 4.6L9 31.5l-3-4Z" />
    </svg>
  );
}

```

## `components/Loader.tsx`

```tsx
"use client"; // timers, DOM access, state

import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { prefersReducedMotion } from "@/hooks/useParallax";
/**
 * Intro loader. Waits for fonts + hero image (max 5s), counts 000 → 100,
 * slides up, then sets data-ready on <html> so the hero animations start.
 */
export default function Loader() {
  const [done, setDone] = useState(false); // true → play the slide-up animation
  const [removed, setRemoved] = useState(false); // true → unmount the loader completely
  const countRef = useRef<HTMLElement>(null); // the "000" text
  const lineRef = useRef<HTMLElement>(null); // the progress line

  useEffect(() => {
    const root = document.documentElement; // <html>
    const ready = () => {
      root.removeAttribute("data-loading"); // unlock scrolling
      root.dataset.ready = "1"; // lets Hero.module.css start its animations
    };

    if (prefersReducedMotion()) {
      ready(); // skip the intro entirely
      setRemoved(true);
      return;
    }

    window.scrollTo(0, 0); // always start at the top

    const MIN = 1500; // minimum loader time (ms)
    const t0 = performance.now(); // start time
    let ok = false; // becomes true when assets are ready
    let shown = 0; // smoothed number being displayed
    let raf = 0; // animation-frame id
    const timers: number[] = []; // timeouts to clean up

    const img = document.querySelector<HTMLImageElement>("#top img"); // first hero image
    const imgReady = new Promise<void>((resolve) => {
      if (!img || img.complete)
        resolve(); // already loaded
      else {
        img.addEventListener("load", () => resolve(), { once: true });
        img.addEventListener("error", () => resolve(), { once: true });
      }
    });
    const fontsReady: Promise<unknown> = document.fonts ? document.fonts.ready : Promise.resolve();
    const timeout = new Promise<void>((resolve) => {
      timers.push(window.setTimeout(resolve, 5000)); // give up waiting after 5s
    });

    Promise.race([Promise.all([fontsReady, imgReady]), timeout]).then(() => {
      ok = true; // allow the counter to reach 100
    });

    const frame = (now: number) => {
      const t = Math.min((now - t0) / MIN, 1); // time progress 0 → 1
      const e = 1 - Math.pow(1 - t, 3); // ease-out
      const goal = ok ? e * 100 : Math.min(e * 100, 92); // wait at 92 until assets load
      shown += (goal - shown) * 0.2; // smooth chase
      const c = Math.round(shown);

      if (countRef.current) countRef.current.textContent = String(c).padStart(3, "0"); // "007", "042" …
      if (lineRef.current) lineRef.current.style.transform = `scaleX(${c / 100})`; // fill the line

      if (ok && t >= 1 && shown > 99.5) {
        if (countRef.current) countRef.current.textContent = "100";
        if (lineRef.current) lineRef.current.style.transform = "scaleX(1)";
        setDone(true); // slide up
        timers.push(window.setTimeout(ready, 250)); // release hero animation
        timers.push(window.setTimeout(() => setRemoved(true), 1500)); // remove from DOM
        return; // stop the loop
      }
      raf = requestAnimationFrame(frame); // next frame
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf); // cleanup
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  if (removed) return null; // nothing to render any more

  return (
    <>
      <style href="loader" precedence="default">
        {css}
      </style>
      <div className={`loader${done ? " " + "loader-done" : ""}`} id="ld" aria-hidden="true">
        <div className="loader-content">
          <Logo className="loader-mark" width={48} height={41} />
          <span className="loader-track">
            <i ref={lineRef} />
          </span>
          <b className="loader-count" ref={countRef}>
            000
          </b>
        </div>
        <span className="loader-tagline">Limitless</span>
      </div>
    </>
  );
}

/* ===================================================================
   Loader styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* Full-screen black intro screen */
.loader {
  position: fixed;
  inset: 0;                                    /* covers the whole viewport */
  z-index: 10000;                              /* above everything */
  display: grid;
  place-items: center;
  background: #0c0c0c;
  color: #fff;
  border-radius: 0 0 50% 50% / 0 0 6vh 6vh;    /* curved bottom edge */
  transition: transform 1.1s cubic-bezier(0.76, 0, 0.24, 1) 0.25s;
}
.loader.loader-done {
  transform: translateY(-100%);                /* slides up and away */
}

.loader-content {
  display: grid;
  justify-items: center;
  gap: 22px;
  transition: opacity 0.45s, transform 0.45s;
}
.loader.loader-done .loader-content {
  opacity: 0;                                  /* logo + counter fade out first */
  transform: translateY(-10px);
}

.loader-mark {
  animation: loader-kf-reveal 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;   /* logo pops in */
}

.loader-track {
  position: relative;
  display: block;
  width: 160px;
  height: 1px;
  background: rgba(255, 255, 255, 0.2);        /* faint line */
  overflow: hidden;
}
.loader-track i {
  position: absolute;
  inset: 0;
  background: #fff;                            /* the filling line */
  transform-origin: left;
  transform: scaleX(0);                        /* JS sets scaleX(0 → 1) */
}

.loader-count {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  font-variant-numeric: tabular-nums;          /* digits don't jiggle */
  color: rgba(255, 255, 255, 0.6);
}

.loader-tagline {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(clamp(24px, 4vw, 44px) + env(safe-area-inset-bottom, 0px));
  text-align: center;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
  transition: opacity 0.4s;
}
.loader.loader-done .loader-tagline {
  opacity: 0;
}

@keyframes loader-kf-reveal {
  from { opacity: 0; transform: translateY(14px) scale(0.96); }
  to   { opacity: 1; transform: none; }
}
`;

```

## `components/Nav.tsx`

```tsx
"use client"; // scroll listeners + state

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Logo from "./Logo";
import { useScrollFrame } from "@/hooks/useParallax";
const MOBILE_LINKS = [
  { label: "About", href: "#about" },
  { label: "Our Power", href: "#power" },
  { label: "Products", href: "#products" },
  { label: "Contact", href: "mailto:contact@nio.com" },
];

export default function Nav() {
  const [open, setOpen] = useState(false); // mobile menu open?
  const [dark, setDark] = useState(false); // use dark text after leaving the hero
  const [hide, setHide] = useState(false); // hide header while scrolling down
  const openRef = useRef(false); // same as `open`, readable inside the scroll callback
  const lastY = useRef(0); // previous scroll position
  const barRef = useRef<HTMLSpanElement>(null); // progress bar element

  const setMenu = useCallback((o: boolean) => {
    openRef.current = o; // keep ref in sync
    setOpen(o); // update UI
    document.documentElement.style.overflow = o ? "hidden" : ""; // lock page scroll while menu is open
  }, []);

  // runs on every scroll frame
  useScrollFrame((y) => {
    const ft = document.getElementById("footer"); // footer element
    const onFooter = !!ft && ft.getBoundingClientRect().top < 48; // nav is over the dark footer?
    setDark(y > window.innerHeight * 0.82 && !onFooter); // dark text only on white sections

    if (Math.abs(y - lastY.current) > 6) {
      // ignore tiny scroll jitters
      setHide(y > lastY.current && y > 320 && !openRef.current); // hide when moving down
      lastY.current = y; // remember position
    }

    const max = document.documentElement.scrollHeight - window.innerHeight; // total scrollable distance
    if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`; // progress 0 → 1
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false); // Esc closes the menu
    };
    const mql = window.matchMedia("(min-width: 901px)"); // desktop breakpoint
    const onMql = (e: MediaQueryListEvent) => {
      if (e.matches) setMenu(false); // resizing to desktop closes the menu
    };

    window.addEventListener("keydown", onKey);
    mql.addEventListener("change", onMql);
    return () => {
      window.removeEventListener("keydown", onKey);
      mql.removeEventListener("change", onMql);
      document.documentElement.style.overflow = ""; // always unlock on unmount
    };
  }, [setMenu]);

  // combine the state flags into one class string
  const cls = ["nav", dark && "nav-dark", hide && "nav-hide", open && "nav-open"].filter(Boolean).join(" ");

  return (
    <>
      <style href="nav" precedence="default">
        {css}
      </style>
      <>
        <span className="nav-bar" ref={barRef} /> {/* scroll progress line */}
        <header className={cls} id="nav">
          {/* left links (desktop) */}
          <nav className="nav-links" aria-label="Primary">
            <a className="nav-link" href="#about">
              About
            </a>
            <a className="nav-link" href="#power">
              Our Power
            </a>
          </nav>

          {/* centre logo */}
          <a className="nav-logo" href="#top" aria-label="NIO home">
            <Logo />
            <span className="nav-logoText">NIO</span>
          </a>

          {/* right links (desktop) */}
          <nav className={`nav-links nav-right`} aria-label="Secondary">
            <a className="nav-link" href="#products">
              Products
            </a>
            <a className="nav-link" href="mailto:contact@nio.com">
              Contact
            </a>
          </nav>

          {/* hamburger (mobile) */}
          <button
            className="nav-burger"
            id="bg"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mn"
            onClick={() => setMenu(!open)}
          >
            <i />
            <i />
          </button>
        </header>
        {/* full-screen mobile menu */}
        <div className={`nav-menu${open ? " " + "nav-open" : ""}`} id="mn" aria-hidden={!open}>
          {MOBILE_LINKS.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              style={{ "--i": i } as CSSProperties} // stagger order
              tabIndex={open ? 0 : -1} // not focusable while hidden
              onClick={() => setMenu(false)} // close after choosing
            >
              {l.label}
            </a>
          ))}
        </div>
      </>
    </>
  );
}

/* ===================================================================
   Nav styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* Thin scroll-progress line at the very top */
.nav-bar {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 80;
  height: 2px;
  background: #fff;
  mix-blend-mode: difference;                  /* visible on both dark and light backgrounds */
  transform: scaleX(0);                        /* JS sets scaleX(scroll progress) */
  transform-origin: left;
  pointer-events: none;
}

/* Header: 3 columns → left links | logo | right links */
.nav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 70;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: calc(20px + env(safe-area-inset-top, 0px)) var(--gutter) 0;
  color: #fff;                                 /* white over the dark hero */
  transition: color 0.5s, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}
.nav.nav-dark { color: var(--ink); }               /* black text once past the hero */
.nav.nav-hide { transform: translateY(-110%); }    /* slides out of view when scrolling down */
.nav.nav-open { color: #fff; }                     /* white while the mobile menu is open */

.nav-links {
  display: flex;
  gap: clamp(20px, 2.6vw, 44px);
}
.nav-right { justify-content: flex-end; }          /* right-hand link group aligns to the right */

/* Individual link with an underline that grows on hover */
.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 44px;                            /* comfortable touch target */
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.nav-link::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: 9px;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.nav-link:hover::after { transform: scaleX(1); }

/* Logo in the centre */
.nav-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.nav-logo:hover { transform: scale(1.05); }
.nav-logoText {
  display: none;                               /* "NIO" word only shown on mobile */
  font-size: 17px;
  font-weight: 700;
}

/* Hamburger button (mobile only) */
.nav-burger {
  position: relative;
  display: none;
  width: 44px;
  height: 44px;
  margin-right: -10px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
}
.nav-burger i {
  position: absolute;
  left: 11px; right: 11px;
  height: 1.5px;
  background: currentColor;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
.nav-burger i:first-child { top: 17px; }
.nav-burger i:last-child { top: 26px; }
.nav.nav-open .nav-burger i:first-child { transform: translateY(4.5px) rotate(45deg); }   /* becomes an X */
.nav.nav-open .nav-burger i:last-child { transform: translateY(-4.5px) rotate(-45deg); }

/* Full-screen mobile menu that reveals with a circular clip-path from the burger */
.nav-menu {
  position: fixed;
  inset: 0;
  z-index: 65;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 0 28px;
  background: #0c0c0c;
  color: #fff;
  visibility: hidden;
  clip-path: circle(0 at calc(100% - 34px) 42px);
  transition: clip-path 0.9s cubic-bezier(0.76, 0, 0.24, 1), visibility 0s linear 0.9s;
}
.nav-menu.nav-open {
  visibility: visible;
  clip-path: circle(150% at calc(100% - 34px) 42px);
  transition: clip-path 0.9s cubic-bezier(0.76, 0, 0.24, 1), visibility 0s;
}
.nav-menu a {
  padding: 10px 0;
  font-size: clamp(36px, 11vw, 60px);
  font-weight: 500;
  letter-spacing: -0.03em;
  opacity: 0;
  transform: translateY(26px);
  transition: opacity 0.6s, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}
.nav-menu.nav-open a {
  opacity: 1;
  transform: none;
  transition-delay: calc(0.28s + var(--i) * 0.07s);   /* links appear one after another */
}

/* Mobile layout: logo left, burger right, desktop links hidden */
@media (max-width: 900px) {
  .nav {
    display: flex;
    justify-content: space-between;
    padding: calc(10px + env(safe-area-inset-top, 0px)) 18px 0;
  }
  .nav-links { display: none; }
  .nav-logoText { display: inline; }
  .nav-burger { display: block; }
}
`;

```

## `components/Hero.tsx`

```tsx
"use client"; // scroll + pointer listeners

import { useEffect, useRef, type CSSProperties } from "react";
import { prefersReducedMotion, useScrollFrame } from "@/hooks/useParallax";
const WORD = "LIMITLESS"; // letters animated one by one

// two groups of stats (left pair, right pair)
const STATS = [
  [
    { label: "Range", value: "610 KM" },
    { label: "Top Speed", value: "200 KM/H" },
  ],
  [
    { label: "Maximum Torque", value: "135 Nm" },
    { label: "Battery", value: "100 KWH" },
  ],
];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null); // the <section>

  // Scroll parallax: write --p (0 → 1) on the hero
  useScrollFrame((y) => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return; // nothing to do
    const p = Math.min(Math.max(y / hero.offsetHeight, 0), 1); // clamp 0..1
    hero.style.setProperty("--p", p.toFixed(4));
  });

  // Mouse parallax: write eased --mx / --my (-1 … 1) on the hero
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return; // mouse devices only
    if (prefersReducedMotion()) return;

    let tx = 0,
      ty = 0; // target position from the pointer
    let cx = 0,
      cy = 0; // current (eased) position
    let raf = 0; // animation-frame id

    const ease = () => {
      cx += (tx - cx) * 0.07; // move 7% of the distance each frame
      cy += (ty - cy) * 0.07;
      hero.style.setProperty("--mx", cx.toFixed(4));
      hero.style.setProperty("--my", cy.toFixed(4));
      // keep animating until we've almost arrived
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(ease) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 (left) … 1 (right)
      ty = (e.clientY / window.innerHeight - 0.5) * 2; // -1 (top) … 1 (bottom)
      if (!raf) raf = requestAnimationFrame(ease); // start easing if idle
    };

    hero.addEventListener("pointermove", move);
    return () => {
      hero.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <style href="hero" precedence="default">
        {css}
      </style>
      <section className="hero" id="top" aria-label="Hero" ref={heroRef}>
        <div className="hero-stage">
          {/* 1) full car photo (back layer) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-base" src="/images/hero-base.jpg" alt="Dark graphite NIO SUV" />

          {/* 2) the giant word (middle layer) */}
          <h1 className="hero-word" aria-label="Limitless">
            {[...WORD].map((c, i) => (
              <span key={i} style={{ "--i": i } as CSSProperties}>
                {c}
              </span> // --i = stagger index
            ))}
          </h1>

          {/* 3) car cut-out (front layer) so the word appears behind the car */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-cut" src="/images/hero-cut.png" alt="" />
        </div>
        <div className="hero-shade" /> {/* subtle dark overlay */}
        {/* spec numbers */}
        <dl className="hero-stats">
          {STATS.map((group, gi) => (
            <div className="hero-group" key={gi}>
              {group.map((s) => (
                <div className="hero-stat" key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

/* ===================================================================
   Hero styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* HERO: tall dark section with the car, the word LIMITLESS and 4 stats */
.hero {
  --p: 0;                                      /* scroll progress 0 → 1 (set by JS) */
  --h: max(100svh, 620px);                     /* hero height */
  position: relative;
  height: var(--h);
  overflow: hidden;
  background: #7d7d80;
  color: #fff;
  z-index: 1;
}

/* The stage is wider than the screen so it can drift with the mouse/scroll */
.hero-stage {
  position: absolute;
  top: 0;
  left: 50%;
  width: max(100vw, calc(var(--h) * 1.7768));
  aspect-ratio: 1672 / 941;
  container-type: inline-size;                 /* lets the word use "cqw" units relative to the stage */
  transform: translate3d(calc(-50% + var(--mx, 0) * -14px), calc(var(--p) * 56px + var(--my, 0) * -8px), 0)
    scale(calc(1 + var(--p) * 0.06));          /* mouse (--mx/--my) + scroll (--p) parallax */
  transform-origin: 50% 60%;
  animation: hero-kf-stageIn 1.9s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.hero-stage img {
  position: absolute;
  display: block;
  left: 0;
  top: 0;
  width: 100%;
}
.hero-stage .hero-base { height: 100%; object-fit: cover; }   /* full car photo (behind the word) */
.hero-stage .hero-cut { height: 59.5%; }                      /* car cut-out (in front of the word) */

/* Giant LIMITLESS letters between the two images */
.hero-word {
  position: absolute;
  top: 4.2%;
  left: 50%;
  margin: 0;
  font-size: min(16.5cqw, 17.6vw);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.035em;
  white-space: nowrap;
  transform: translate3d(calc(-50% + var(--mx, 0) * 1.3cqw), calc(var(--p) * 5cqw + var(--my, 0) * 0.7cqw), 0);
  user-select: none;
}
.hero-word span {
  display: inline-block;
  animation: hero-kf-rise 1.3s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(0.3s + var(--i) * 0.065s);   /* letters hero-kf-rise one by one */
}

.hero-shade {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.1);              /* slight darkening for text legibility */
  pointer-events: none;
}

/* Stats row at the bottom */
.hero-stats {
  position: absolute;
  left: 0; right: 0;
  bottom: calc(clamp(28px, 6.5vh, 64px) + 32px);
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  margin: 0;
  padding: 0 var(--gutter);
}
.hero-group { display: flex; }                      /* left pair / right pair */
.hero-stat {
  padding: 0 clamp(18px, 2.6vw, 40px);
  animation: hero-kf-up 1.2s 1.1s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.hero-stat:first-child { padding-left: 0; }
.hero-stat:last-child { padding-right: 0; }
.hero-stat + .hero-stat { border-left: 1px solid rgba(255, 255, 255, 0.32); }   /* thin divider */
.hero-stats dt { font-size: 12px; opacity: 0.78; }
.hero-stats dd {
  margin: 8px 0 0;
  font-size: clamp(20px, 2.2vw, 34px);
  font-weight: 500;
  white-space: nowrap;
}

/* Animations wait (paused) until Loader.hero-tsx sets <html data-ready> */
.hero-stage,
.hero-word span,
.hero-stat { animation-play-state: paused; }
html[data-ready] .hero-stage,
html[data-ready] .hero-word span,
html[data-ready] .hero-stat { animation-play-state: running; }

@keyframes hero-kf-stageIn { from { scale: 1.08; } to { scale: 1; } }
@keyframes hero-kf-rise { from { opacity: 0; transform: translateY(22%); } to { opacity: 1; transform: none; } }
@keyframes hero-kf-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }

/* Tablet */
@media (min-width: 1025px) and (max-aspect-ratio: 7/5) { .hero-word { top: 6%; } }
@media (max-width: 1024px) {
  .hero { --h: clamp(560px, 66svh, 760px); }
  .hero-stage { width: max(118vw, calc(var(--h) * 1.7768)); }
  .hero-word { top: 8%; }
}
/* Phone */
@media (max-width: 720px) {
  .hero { --h: 560px; }
  .hero-stage { width: max(200vw, calc(var(--h) * 1.7768)); left: calc(50% + 8vw); }
  .hero-word { top: 13%; }
  .hero-stats { gap: 4px; }
  .hero-stat { padding: 0 8px; }
  .hero-stats dt { font-size: 10px; }
  .hero-stats dd { margin-top: 5px; font-size: 14px; }
}
@media (max-width: 380px) { .hero-stats dd { font-size: 13px; } }
`;

```

## `components/About.tsx`

```tsx
"use client"; // refs, hooks, click handler

import { useRef } from "react";
import Container from "./Container";
import CountUp from "./CountUp";
import PillButton from "./PillButton";
import Reveal from "./Reveal";
import SplitText from "./SplitText";
import { useParallax } from "@/hooks/useParallax";
const COUNTERS = [
  { label: "Global Markets", to: 90, suffix: "+" },
  { label: "Active Forums", to: 500, suffix: "+" },
  { label: "Drivers Satisfied", to: 10, suffix: "K" },
];

export default function About() {
  const photoRef = useRef<HTMLDivElement>(null); // photo wrapper
  useParallax(photoRef, 0.06); // photo drifts slightly while scrolling

  // arrow button: smooth-scroll to the About section
  const scrollDown = () => {
    const about = document.getElementById("about");
    if (about) window.scrollTo({ top: about.offsetTop - 24, behavior: "smooth" });
  };

  return (
    <>
      <style href="about" precedence="default">
        {css}
      </style>
      <section className="about" id="about">
        {/* notch behind the button */}
        <svg className="about-bump" viewBox="0 0 260 84" aria-hidden="true">
          <path d="M0 80H50C72 80 90 62 90 40A40 40 0 0 1 170 40C170 62 188 80 210 80H260V84H0Z" />
        </svg>

        {/* round down-arrow button */}
        <button className="about-down" id="down" aria-label="Scroll down" onClick={scrollDown}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <path
              d="m6 9 6 6 6-6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <Container>
          {/* ---- row 1: text + photo ---- */}
          <div className="about-top">
            <div className="about-copy">
              <SplitText text="About NIO" as="h2" />

              <Reveal as="p" className="about-lead" delay={0.08}>
                NIO is revolutionizing mobility with innovative electric vehicles, blending technology, sustainability,
                and luxury to provide a cleaner, smarter, more connected world. Join us in driving toward a sustainable
                future.
              </Reveal>

              <Reveal as="ul" className="about-counters" delay={0.16}>
                {COUNTERS.map((c) => (
                  <li key={c.label}>
                    <small>{c.label}</small>
                    <CountUp to={c.to} suffix={c.suffix} />
                  </li>
                ))}
              </Reveal>

              <Reveal delay={0.24}>
                <PillButton href="#power">About NIO</PillButton>
              </Reveal>
            </div>

            {/* photo revealed with a right-to-left wipe */}
            <Reveal variant="wipe" delay={0.12}>
              <div className="about-photo" ref={photoRef}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/about-photo.jpg" alt="NIO ES6 rear view" />
              </div>
            </Reveal>
          </div>

          {/* ---- row 2: "Our Power" ---- */}
          <div className="about-future" id="power">
            <SplitText text="The Future of|Luxury is Electric" as="h3" />

            <Reveal as="p" className="about-note" delay={0.1}>
              Step into the future of automotive excellence. Advanced technology that transforms every journey into an
              extraordinary experience.
            </Reveal>

            <Reveal delay={0.18}>
              <PillButton href="#products">See Our Products</PillButton>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}

/* ===================================================================
   About styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* ABOUT: white rounded sheet that overlaps the bottom of the hero */
.about {
  position: relative;
  z-index: 2;
  margin-top: -32px;                           /* pulls up over the hero */
  padding: clamp(40px, 5vw, 80px) clamp(18px, 2.5vw, 48px) 0;
  background: #fff;
  border-radius: 32px 32px 0 0;
}

/* Notch shape that sits above the sheet, behind the round arrow button */
.about-bump {
  position: absolute;
  left: 50%;
  bottom: calc(100% - 4px);
  width: 260px;
  height: 84px;
  fill: #fff;
  transform: translateX(-50%);
  pointer-events: none;
}

/* Round "scroll down" button */
.about-down {
  position: absolute;
  left: 50%;
  top: -68px;
  width: 56px;
  height: 56px;
  margin-left: -28px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--ink);
  color: #fff;
  z-index: 1;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), background 0.4s;
}
.about-down svg { animation: about-kf-nudge 2.4s ease-in-out infinite; }       /* arrow bobs up and down */
.about-down:hover { background: #2b2b2d; transform: translateY(2px) scale(1.06); }

/* Two columns: text left, photo right */
.about-top {
  display: grid;
  grid-template-columns: minmax(280px, 0.42fr) 1fr;
  align-items: start;
  gap: clamp(16px, 3vw, 56px);
}
.about-copy { padding-top: clamp(4px, 1.2vw, 24px); }

.about-lead {
  max-width: 320px;
  margin: 24px 0 0;
  font-size: 12.5px;
  line-height: 1.75;
  color: #2d2d2f;
}

/* Counters row (90+ / 500+ / 10K) */
.about-counters {
  display: flex;
  margin: clamp(28px, 3vw, 48px) 0 clamp(28px, 3vw, 44px);
  padding: 0;
  list-style: none;
}
.about-counters li {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 clamp(14px, 1.6vw, 26px);
}
.about-counters li:first-child { padding-left: 0; }
.about-counters li + li { border-left: 1px solid #111; }              /* divider lines */
.about-counters small { font-size: 10.5px; color: var(--mute); }
.about-counters b {
  font-size: clamp(22px, 1.9vw, 30px);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

/* Photo with scroll parallax (--py set by useParallax) and hover zoom */
.about-photo { transform: translate3d(0, var(--py, 0px), 0); }
.about-photo img {
  display: block;
  width: 106%;
  height: auto;
  margin-right: -6%;
  transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.about-photo:hover img { transform: scale(1.025); }

/* "The Future of Luxury is Electric" row */
.about-future {
  display: grid;
  grid-template-columns: 37% 1fr auto;
  align-items: end;
  gap: 24px;
  margin-top: clamp(32px, 4vw, 72px);
}
.about-note {
  max-width: 260px;
  margin: 0;
  font-size: 11.5px;
  line-height: 1.7;
  color: #2d2d2f;
}

@keyframes about-kf-nudge { 50% { transform: translateY(3px); } }

@media (max-width: 900px) {
  .about-top { grid-template-columns: 1fr; }
  .about-photo img { width: 112%; margin: 0 -6%; }
  .about-future { grid-template-columns: 1fr; align-items: start; gap: 18px; }
}
@media (max-width: 720px) {
  .about { border-radius: 24px 24px 0 0; margin-top: -24px; }
  .about-bump { width: 208px; height: 67px; }
  .about-down { top: -54px; width: 46px; height: 46px; margin-left: -23px; }
}
`;

```

## `components/Products.tsx`

```tsx
"use client"; // state + hooks

import { useRef, useState } from "react";
import Container from "./Container";
import Reveal from "./Reveal";
import { useMagnetic } from "@/hooks/useMagnetic";
import { useParallax } from "@/hooks/useParallax";
type Series = "EC" | "ET" | "ES"; // model families
type Tab = "ALL" | Series; // tabs include "ALL"

type Model = {
  series: Series;
  name: string;
  range: string;
  accel: string; // 0-100 km/h time
  battery: string;
  img: number; // index into CARS
};

const TABS: Tab[] = ["ALL", "EC", "ET", "ES"]; // tab order

// three car photos reused by the six models
const CARS = ["/images/car-1.webp", "/images/car-2.webp", "/images/car-3.webp"];

// all models (order = order shown under the ALL tab)
const MODELS: Model[] = [
  { series: "ET", name: "ET7", range: "610 KM", accel: "3.8 S", battery: "100 KWH", img: 0 },
  { series: "ES", name: "ES6", range: "510 KM", accel: "4.7 S", battery: "84 KWH", img: 1 },
  { series: "EC", name: "EC6", range: "480 KM", accel: "4.5 S", battery: "75 KWH", img: 2 },
  { series: "ES", name: "ES8", range: "500 KM", accel: "4.9 S", battery: "100 KWH", img: 0 },
  { series: "EC", name: "EC7", range: "530 KM", accel: "4.3 S", battery: "90 KWH", img: 1 },
  { series: "ET", name: "ET5", range: "560 KM", accel: "4.0 S", battery: "90 KWH", img: 2 },
];

// round arrow button (own component so each gets its own magnetic effect)
function ArrowButton({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useMagnetic(ref, 0.4); // follows the cursor a little

  return (
    <button
      ref={ref}
      className={`products-arrow ${dir === "prev" ? "products-prev" : "products-next"}`}
      aria-label={dir === "prev" ? "Previous model" : "Next model"}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
        <path
          d={dir === "prev" ? "m14.5 6-6 6 6 6" : "m9.5 6 6 6-6 6"} // < or >
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export default function Products() {
  const [tab, setTab] = useState<Tab>("ALL"); // active tab
  const [idx, setIdx] = useState(0); // index inside the filtered list
  const [dir, setDir] = useState<1 | -1>(1); // 1 = next (slides from right), -1 = previous

  const wmRef = useRef<HTMLDivElement>(null); // watermark wrapper
  useParallax(wmRef, 0.06); // watermark drifts on scroll

  const list = tab === "ALL" ? MODELS : MODELS.filter((m) => m.series === tab); // models for this tab
  const model = list[idx]; // currently displayed model

  // change tab (ignore clicking the already-active tab)
  const pickTab = (t: Tab) => {
    if (t === tab) return;
    setTab(t);
    setIdx(0); // restart from first model
    setDir(1);
  };

  // previous / next with wrap-around
  const step = (d: 1 | -1) => {
    setDir(d);
    setIdx((i) => (i + d + list.length) % list.length);
  };

  // data for the 4-column spec strip
  const specs = [
    ["Range", model.range],
    ["Top Speed", "200 KM/H"],
    ["Acceleration", "0-100 " + model.accel],
    ["Battery", model.battery],
  ];

  // changing this key remounts elements so their entrance animation plays again
  const animKey = `${tab}-${idx}`;

  return (
    <>
      <style href="products" precedence="default">
        {css}
      </style>
      <section className="products" id="products">
        <Container>
          {/* tabs */}
          <Reveal className="products-tabs">
            <div style={{ display: "contents" }} role="tablist" aria-label="Model series">
              {TABS.map((t) => (
                <button
                  key={t}
                  className={`products-tab${t === tab ? " " + "products-tabActive" : ""}`}
                  role="tab"
                  aria-selected={t === tab}
                  onClick={() => pickTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </Reveal>

          {/* card */}
          <Reveal className="products-card" variant="zoom" delay={0.1}>
            {/* big faint model name */}
            <div className="products-watermark" ref={wmRef}>
              <span key={animKey}>{model.name}</span>
            </div>

            {/* car image */}
            <div className={`products-slide${dir < 0 ? " " + "products-back" : ""}`} key={`slide-${animKey}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={CARS[model.img]} alt={`NIO ${model.name} side profile`} />
            </div>

            <ArrowButton dir="prev" onClick={() => step(-1)} />
            <ArrowButton dir="next" onClick={() => step(1)} />

            {/* spec strip */}
            <dl className="products-specs" key={`sp-${animKey}`}>
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

/* ===================================================================
   Products styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* PRODUCTS: tabs + big grey card carousel */
.products {
  padding: clamp(40px, 5.5vw, 96px) clamp(18px, 2.5vw, 48px) clamp(48px, 5vw, 88px);
  background: #fff;
}

/* ALL / EC / ET / ES tabs */
.products-tabs {
  display: flex;
  justify-content: center;
  gap: clamp(8px, 2vw, 32px);
  margin-bottom: clamp(18px, 2vw, 32px);
}
.products-tab {
  position: relative;
  min-height: 44px;
  min-width: clamp(56px, 7vw, 110px);
  padding: 12px 0;
  border: 0;
  background: none;
  font-size: 12px;
  font-weight: 500;
  color: #7b7b80;
  transition: color 0.4s;
}
.products-tab::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 1px;
  background: var(--ink);
  transform: scaleX(0);                        /* underline hidden … */
  transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
}
.products-tab:hover,
.products-tabActive { color: var(--ink); }
.products-tabActive::after { transform: scaleX(1); }    /* … and drawn for the active tab */

/* Grey rounded card */
.products-card {
  position: relative;
  overflow: hidden;
  padding: clamp(80px, 13vw, 220px) 0 clamp(88px, 9vw, 150px);
  border-radius: clamp(18px, 1.8vw, 28px);
  background: var(--card);
}

/* Car image (slides in from the right, or from the left when going back) */
.products-slide {
  position: relative;
  z-index: 2;
  width: 78%;
  margin: 0 auto;
  animation: products-kf-slide 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.products-slide::after {                                /* soft shadow under the car */
  content: "";
  position: absolute;
  left: 8%; right: 8%; bottom: 3%;
  height: 7%;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.3);
  filter: blur(16px);
}
.products-slide.products-back { animation-name: products-kf-slideBack; }
.products-slide img {
  display: block;
  width: 100%;
  height: auto;
  position: relative;
  z-index: 1;
  transition: transform 1.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.products-card:hover .products-slide img { transform: scale(1.018); }

/* Huge faint model name behind the car */
.products-watermark {
  position: absolute;
  top: clamp(10px, 2vw, 32px);
  left: 0; right: 0;
  z-index: 1;
  display: flex;
  justify-content: center;
  transform: translate3d(0, var(--py, 0px), 0);   /* parallax */
  pointer-events: none;
}
.products-watermark span {
  font-size: clamp(90px, 15vw, 270px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
  color: rgba(0, 0, 0, 0.05);
  animation: products-kf-up 1.1s both;
}

/* Previous / next arrows */
.products-arrow {
  position: absolute;
  top: 46%;
  z-index: 3;
  display: grid;
  place-items: center;
  width: clamp(40px, 3.2vw, 48px);
  height: clamp(40px, 3.2vw, 48px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #fff;
  transform: translate3d(var(--mx, 0px), calc(-50% + var(--my, 0px)), 0);   /* centred + magnetic */
  transition: transform 0.45s, background 0.3s, color 0.3s;
}
.products-arrow:hover {
  background: var(--ink);
  color: #fff;
  transform: translate3d(var(--mx, 0px), calc(-50% + var(--my, 0px)), 0) scale(1.08);
}
.products-prev { left: clamp(14px, 2.6vw, 44px); }
.products-next { right: clamp(14px, 2.6vw, 44px); }

/* Spec strip at the bottom of the card */
.products-specs {
  position: absolute;
  left: 0; right: 0;
  bottom: clamp(24px, 3.4vw, 56px);
  z-index: 2;
  display: flex;
  justify-content: center;
  margin: 0;
  animation: products-kf-up 0.9s 0.15s both;
}
.products-specs div { min-width: clamp(110px, 12vw, 190px); padding: 0 clamp(16px, 2.4vw, 40px); }
.products-specs div + div { border-left: 1px solid rgba(12, 12, 12, 0.32); }
.products-specs dt { font-size: 11px; color: var(--mute); }
.products-specs dd {
  margin: 6px 0 0;
  font-size: clamp(15px, 1.35vw, 21px);
  font-weight: 500;
  white-space: nowrap;
}

@keyframes products-kf-slide { from { opacity: 0; transform: translate3d(6%, 0, 0); } to { opacity: 1; transform: none; } }
@keyframes products-kf-slideBack { from { opacity: 0; transform: translate3d(-6%, 0, 0); } to { opacity: 1; transform: none; } }
@keyframes products-kf-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }

@media (max-width: 720px) {
  .products-card { padding-bottom: 150px; }
  .products-specs { display: grid; grid-template-columns: 1fr 1fr; row-gap: 16px; padding: 0 20px; }   /* 2×2 grid on phones */
  .products-specs div { min-width: 0; padding: 0 14px; }
  .products-specs div:nth-child(odd) { border-left: 0; padding-left: 0; }
  .products-slide { width: 92%; }
  .products-arrow { top: 48px; }
}
`;

```

## `components/DetailsRows.tsx`

```tsx
"use client"; // state + pointer/keyboard events

import { useRef, useState, type CSSProperties } from "react";
import Container from "./Container";
import Reveal from "./Reveal";
import SplitText from "./SplitText";
import { DETAIL_ROWS, type DetailRow, type DetailTile } from "./detailsData"; // content lives in its own file
type TileProps = {
  tile: DetailTile;
  active: boolean; // is this tile open?
  onActivate: () => void; // open it
  onDeactivate: () => void; // close it
  onToggle: () => void; // open/close (touch)
};

function Tile({ tile, active, onActivate, onDeactivate, onToggle }: TileProps) {
  const pointerType = useRef("mouse"); // last input: "mouse" | "touch" | "pen" | "keyboard"

  return (
    <button
      type="button"
      className={`details-tile${active ? " " + "details-on" : ""}`}
      style={{ "--g": tile.g } as CSSProperties} // flex weight
      aria-pressed={active}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType; // remember how the user pressed
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") pointerType.current = "keyboard";
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onActivate(); // hover opens (mouse only)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onDeactivate(); // leaving closes
      }}
      onFocus={(e) => {
        let keyboardFocus = true;
        try {
          keyboardFocus = e.currentTarget.matches(":focus-visible"); // only keyboard focus (not mouse click)
        } catch {
          keyboardFocus = true; // old browsers
        }
        if (keyboardFocus) onActivate();
      }}
      onBlur={onDeactivate}
      onClick={() => {
        if (pointerType.current === "mouse") return; // mouse already handled by hover
        onToggle(); // touch / pen / keyboard toggle
      }}
    >
      {/* background photo */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tile.src} alt={tile.alt} width={tile.width} height={tile.height} />

      {/* glass caption */}
      <span className="details-caption">
        <span className="details-tag">{tile.tag}</span>
        <strong>{tile.title}</strong>
        <span className="details-more">
          <span>{tile.more}</span>
        </span>
      </span>

      {/* + icon */}
      <span className="details-icon">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    </button>
  );
}

function Row({ row }: { row: DetailRow }) {
  const [active, setActive] = useState<number | null>(null); // index of the open tile, or null

  return (
    <Reveal variant="zoom" delay={row.delay}>
      <div className="details-row" style={{ "--sum": row.sum } as CSSProperties}>
        {row.tiles.map((tile, i) => (
          <Tile
            key={tile.src}
            tile={tile}
            active={active === i}
            onActivate={() => setActive(i)}
            onDeactivate={() => setActive(null)}
            onToggle={() => setActive((a) => (a === i ? null : i))}
          />
        ))}
      </div>
    </Reveal>
  );
}

export default function DetailsRows() {
  return (
    <>
      <style href="details" precedence="default">
        {css}
      </style>
      <section className="details-gallery" id="details" aria-label="Design details">
        <Container>
          {/* heading row */}
          <div className="details-header">
            <SplitText text="Crafted down to|the last detail" as="h2" />

            <Reveal as="p" className="details-note" delay={0.1}>
              Explore the design, technology and engineering behind every NIO.
            </Reveal>

            <Reveal delay={0.18}>
              <span className="details-chip">
                <i />
                Hover or tap a tile
              </span>
            </Reveal>
          </div>

          {/* three rows of two tiles */}
          <div className="details-rows">
            {DETAIL_ROWS.map((row) => (
              <Row key={row.sum} row={row} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

/* ===================================================================
   DetailsRows styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* DETAILS: "Crafted down to the last detail" gallery */
.details-gallery {
  --gap: clamp(8px, 0.9vw, 14px);              /* space between tiles and rows */
  position: relative;
  z-index: 2;
  padding: clamp(16px, 3vw, 48px) clamp(18px, 2.5vw, 48px) clamp(48px, 5vw, 88px);
  border-radius: 0 0 32px 32px;
  background: #fff;
}

/* Heading row: title | note | chip */
.details-header {
  display: grid;
  grid-template-columns: 37% 1fr auto;
  align-items: end;
  gap: 24px;
  margin-bottom: clamp(24px, 3vw, 48px);
}
.details-header h2 { line-height: 1.25; }
.details-note {
  max-width: 260px;
  margin: 0;
  font-size: 11.5px;
  line-height: 1.7;
  color: #2d2d2f;
}
.details-chip {                                        /* "Hover or tap a tile" pill */
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border: 1px solid rgba(12, 12, 12, 0.18);
  border-radius: 999px;
  font-size: 12px;
  color: #2d2d2f;
  white-space: nowrap;
}
.details-chip i {                                      /* blinking dot */
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ink);
  animation: details-kf-blink 2s ease-in-out infinite;
}

.details-rows { display: grid; gap: var(--gap); }

/* A row: tiles share one height because flex-grow = image aspect ratio */
.details-row {
  display: flex;
  gap: var(--gap);
  aspect-ratio: var(--sum);                    /* sum of the tile ratios */
}

.details-tile {
  position: relative;
  isolation: isolate;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  flex: var(--g) 1 0%;                         /* weight of this tile */
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: clamp(14px, 1.4vw, 22px);
  background: #e2e3e7;
  overflow: hidden;
  text-align: left;
  color: #fff;
  transition: flex-grow 0.9s cubic-bezier(0.16, 1, 0.3, 1);
}
.details-tile.details-on { flex-grow: calc(var(--g) * 1.4); } /* active tile grows 40% wider */
.details-tile img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.01);
  transition: transform 1.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.details-tile.details-on img { transform: scale(1.07); }       /* slow zoom on the active tile */

/* Glass caption */
.details-caption {
  position: absolute;
  left: clamp(10px, 1.2vw, 18px);
  bottom: clamp(10px, 1.2vw, 18px);
  display: grid;
  gap: 6px;
  max-width: min(80%, 420px);
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(12, 12, 12, 0.5);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}
.details-tag {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.7;
}
.details-caption strong {
  font-size: clamp(13px, 1.05vw, 16px);
  font-weight: 500;
  line-height: 1.35;
}

/* Extra text that expands (0fr → 1fr) when the tile is active */
.details-more {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}
.details-more span {
  overflow: hidden;
  font-size: 12px;
  line-height: 1.6;
  opacity: 0;
  transition: opacity 0.5s;
}
.details-tile.details-on .details-more { grid-template-rows: 1fr; }
.details-tile.details-on .details-more span { padding-top: 2px; opacity: 0.85; }

/* "+" icon that rotates into "×" */
.details-icon {
  position: absolute;
  top: clamp(10px, 1.2vw, 18px);
  right: clamp(10px, 1.2vw, 18px);
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  color: var(--ink);
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), background 0.3s, color 0.3s;
}
.details-tile.details-on .details-icon { background: var(--ink); color: #fff; transform: rotate(135deg); }

@keyframes details-kf-blink { 50% { opacity: 0.25; } }

@media (max-width: 900px) {
  .details-header { grid-template-columns: 1fr; align-items: start; gap: 18px; }
}
/* phones: tiles stack vertically */
@media (max-width: 720px) {
  .details-row { flex-direction: column; aspect-ratio: auto; }
  .details-row .details-tile { flex: none; width: 100%; aspect-ratio: var(--g); }
  .details-row .details-tile.details-on { flex-grow: 0; }
}
@media (max-width: 560px) {
  .details-caption { max-width: calc(100% - 20px); }
}
`;

```

## `components/Footer.tsx`

```tsx
"use client"; // scroll + observer + refs

import { useRef } from "react";
import Logo from "./Logo";
import Reveal from "./Reveal";
import { useInView } from "@/hooks/useInView";
import { useMagnetic } from "@/hooks/useMagnetic";
import { prefersReducedMotion, useScrollFrame } from "@/hooks/useParallax";
const NIO = "https://www.nio.com"; // all footer links point to the official site

// link columns (title + [label, url] pairs)
const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Models",
    links: ["ES9", "ES8", "ES6", "EC6", "ET9", "ET7", "ET5", "ET5 Touring"].map((l): [string, string] => [l, NIO]),
  },
  {
    title: "Experience",
    links: ["NIO Power", "NIO House", "NIO Life", "NIO Service", "NIO Full Stack"].map((l): [string, string] => [
      l,
      NIO,
    ]),
  },
  {
    title: "Company",
    links: [
      ["We are NIO", NIO],
      ["Newsroom", NIO + "/news"],
    ],
  },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null); // <footer>
  const innerRef = useRef<HTMLDivElement>(null); // content wrapper that gets --fy
  const topRef = useRef<HTMLButtonElement>(null); // back-to-top button
  const [bigRef, bigShown] = useInView<HTMLDivElement>(); // giant "NIO" visible?

  useMagnetic(topRef, 0.35); // back-to-top follows the cursor slightly

  // footer "reveal" effect: content starts 64px higher and settles to 0 as you scroll
  useScrollFrame(() => {
    const ft = footerRef.current;
    const inner = innerRef.current;
    if (!ft || !inner || prefersReducedMotion()) return;
    const r = ft.getBoundingClientRect();
    const pg = Math.min(Math.max((window.innerHeight - r.top) / r.height, 0), 1); // 0 → 1
    inner.style.setProperty("--fy", ((1 - pg) * -64).toFixed(1) + "px");
  });

  return (
    <>
      <style href="footer" precedence="default">
        {css}
      </style>
      <footer className="footer" id="footer" ref={footerRef}>
        <div className="footer-inner" ref={innerRef}>
          <div className="footer-main">
            {/* brand column */}
            <Reveal className="footer-brand">
              <div className="footer-logoRow">
                <Logo width={30} height={26} />
                NIO
              </div>
              <p className="footer-blurb">
                Premium electric vehicles blending technology, sustainability and luxury for a cleaner, smarter, more
                connected world.
              </p>
              <a className="footer-visit" href={NIO} target="_blank" rel="noopener noreferrer">
                Visit nio.com
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
                  <path
                    d="M7 17 17 7M9 7h8v8"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <p className="footer-legal">Independent concept design. NIO and its marks belong to NIO Inc.</p>
            </Reveal>

            {/* link columns */}
            <div className="footer-cols">
              {COLUMNS.map((col, i) => (
                <Reveal key={col.title} delay={0.12 + i * 0.1}>
                  <h4>{col.title}</h4>
                  <ul>
                    {col.links.map(([label, href]) => (
                      <li key={label}>
                        <a href={href} target="_blank" rel="noopener noreferrer">
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>

          {/* giant NIO + back to top */}
          <div className="footer-base">
            <div className={`footer-big${bigShown ? " " + "footer-show" : ""}`} ref={bigRef} aria-hidden="true">
              <span>
                <b>N</b>
              </span>
              <span>
                <b>I</b>
              </span>
              <span>
                <b>O</b>
              </span>
            </div>

            <button
              className="footer-totop"
              id="tt"
              ref={topRef}
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                <path
                  d="M12 19V5M6 11l6-6 6 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}

/* ===================================================================
   Footer styles — plain CSS inside the component.
   React 19 hoists <style href precedence> into <head> and de-duplicates it.
   =================================================================== */
const css = `
/* FOOTER: black sheet with link columns and giant outlined NIO */
.footer {
  --sp: clamp(40px, 5vw, 72px);                /* base vertical spacing */
  position: relative;
  z-index: 1;
  margin-top: -32px;                           /* tucks under the rounded details section */
  padding: calc(32px + var(--sp)) 0 calc(var(--sp) / 2 + env(safe-area-inset-bottom, 0px));
  background: #0c0c0c;
  color: #fff;
  overflow: hidden;
}
.footer-inner {
  max-width: 1680px;
  margin: 0 auto;
  padding: 0 var(--gutter);
  transform: translate3d(0, var(--fy, 0px), 0);   /* slides up as the footer is revealed */
}

/* Brand column + 3 link columns */
.footer-main {
  display: grid;
  grid-template-columns: 1.7fr repeat(3, 1fr);
  gap: clamp(28px, 4vw, 72px);
  padding: 0 0 var(--sp);
}
.footer-brand { max-width: 400px; }
.footer-logoRow {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 30px;
  font-size: 20px;
  font-weight: 700;
}
.footer-blurb {
  margin: 20px 0 28px;
  font-size: 13px;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.62);
}
.footer-visit {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font-size: 13px;
  font-weight: 500;
  color: #fff;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.footer-visit:hover { transform: translateX(6px); }
.footer-legal {
  margin: 16px 0 0;
  font-size: 11px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.45);
}

.footer-cols { display: contents; }                   /* the 3 columns join the .footer-main grid directly */
.footer-cols h4 {
  display: flex;
  align-items: center;
  min-height: 30px;
  margin: 0 0 20px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
}
.footer-cols ul { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.footer-cols a {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.86);
  transition: color 0.3s, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.footer-cols a:hover { color: #fff; transform: translateX(6px); }

/* Bottom: huge NIO + back-to-top */
.footer-base {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}
.footer-big {
  display: flex;
  justify-content: flex-start;
  margin-left: -0.05em;
  font-size: clamp(72px, 16vw, 280px);
  font-weight: 700;
  line-height: 0.78;
  letter-spacing: -0.05em;
  user-select: none;
}
.footer-big span { display: block; overflow: hidden; padding: 0.04em 0.01em 0; }   /* mask for the letter slide-up */
.footer-big b {
  display: block;
  font-weight: 700;
  color: transparent;                          /* outlined letters */
  -webkit-text-stroke: 1px rgba(255, 255, 255, 0.3);
  transform: translateY(110%);                 /* hidden below the mask */
  transition: transform 1.4s cubic-bezier(0.16, 1, 0.3, 1), color 0.5s;
}
.footer-big.footer-show b { transform: none; }
.footer-big.footer-show span:nth-child(2) b { transition-delay: 0.12s, 0s; }   /* N, I, O rise one after another */
.footer-big.footer-show span:nth-child(3) b { transition-delay: 0.24s, 0s; }
.footer-big.footer-show b:hover { color: #fff; transition-delay: 0s; }          /* fills white on hover */

.footer-totop {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  background: none;
  color: #fff;
  transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);   /* magnetic */
  transition: background 0.3s, color 0.3s, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.footer-totop:hover { background: #fff; color: var(--ink); }

@media (max-width: 960px) {
  .footer-main { grid-template-columns: repeat(3, 1fr); }
  .footer-brand { grid-column: 1 / -1; max-width: 460px; }
}
@media (max-width: 480px) {
  .footer-main { grid-template-columns: 1fr 1fr; }
  .footer-main > div:nth-child(4) { grid-column: 1 / -1; }
}
@media (prefers-reduced-motion: reduce) {
  .footer-big b { transform: none; }
}
`;

```

## `components/detailsData.ts`

```ts
// Content for the "Crafted down to the last detail" section.
// Edit text / images here — no need to touch the component.

export type DetailTile = { // one image tile
  /** flex-grow weight = image aspect ratio (width / height), so tiles in a row share one height */
  g: number;
  src: string;
  alt: string;
  width: number;
  height: number;
  tag: string;
  title: string;
  more: string;
};

export type DetailRow = {
  /** sum of the tile weights = the row's aspect ratio */
  sum: number;
  /** reveal delay in seconds */
  delay: number;
  tiles: DetailTile[];
};

// three rows, two tiles each (g values = image width / height)
export const DETAIL_ROWS: DetailRow[] = [
  {
    sum: 2.3383,
    delay: 0,
    tiles: [
      {
        g: 1.1767,
        src: "/images/detail-exterior.webp",
        alt: "NIO ES6 rear view",
        width: 626,
        height: 532,
        tag: "Exterior",
        title: "Designed for a cleaner, smarter tomorrow.",
        more: "Sculpted surfaces and a full-width light signature define the ES6 from every angle.",
      },
      {
        g: 1.1617,
        src: "/images/detail-interior.webp",
        alt: "NIO cabin",
        width: 618,
        height: 532,
        tag: "Interior",
        title: "Intelligent by design.",
        more: "A panoramic view, a minimalist cockpit and a central display that keeps everything within reach.",
      },
    ],
  },
  {
    sum: 3.1552,
    delay: 0.08,
    tiles: [
      {
        g: 1.5827,
        src: "/images/detail-lighting.webp",
        alt: "Front light signature",
        width: 622,
        height: 393,
        tag: "Lighting",
        title: "Precision in every detail.",
        more: "Slim adaptive LED lighting shapes a precise, unmistakable face.",
      },
      {
        g: 1.5725,
        src: "/images/detail-wheel.webp",
        alt: "Alloy wheel",
        width: 618,
        height: 393,
        tag: "Performance",
        title: "Performance in motion.",
        more: "Aerodynamic alloy wheels tuned for stability and confident, efficient handling.",
      },
    ],
  },
  {
    sum: 4.0789,
    delay: 0.16,
    tiles: [
      {
        g: 2.0461,
        src: "/images/detail-rear-light.webp",
        alt: "Rear light bar",
        width: 622,
        height: 304,
        tag: "Design",
        title: "A new light for a new era.",
        more: "A continuous light bar signs off the rear with a distinctive night-time presence.",
      },
      {
        g: 2.0329,
        src: "/images/detail-charging.webp",
        alt: "Charging port",
        width: 618,
        height: 304,
        tag: "Charging",
        title: "Charge for a better future.",
        more: "Simple, fast charging built into the design. Plug in, power up and move on.",
      },
    ],
  },
];

```
