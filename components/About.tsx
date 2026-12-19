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
