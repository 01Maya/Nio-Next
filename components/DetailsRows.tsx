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
