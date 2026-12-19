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
