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
