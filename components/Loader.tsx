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
