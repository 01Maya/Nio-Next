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
