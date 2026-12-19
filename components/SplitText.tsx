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
