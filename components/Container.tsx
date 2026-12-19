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
