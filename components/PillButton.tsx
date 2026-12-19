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
