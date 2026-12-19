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
