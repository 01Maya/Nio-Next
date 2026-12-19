// Content for the "Crafted down to the last detail" section.
// Edit text / images here — no need to touch the component.

export type DetailTile = { // one image tile
  /** flex-grow weight = image aspect ratio (width / height), so tiles in a row share one height */
  g: number;
  src: string;
  alt: string;
  width: number;
  height: number;
  tag: string;
  title: string;
  more: string;
};

export type DetailRow = {
  /** sum of the tile weights = the row's aspect ratio */
  sum: number;
  /** reveal delay in seconds */
  delay: number;
  tiles: DetailTile[];
};

// three rows, two tiles each (g values = image width / height)
export const DETAIL_ROWS: DetailRow[] = [
  {
    sum: 2.3383,
    delay: 0,
    tiles: [
      {
        g: 1.1767,
        src: "/images/detail-exterior.webp",
        alt: "NIO ES6 rear view",
        width: 626,
        height: 532,
        tag: "Exterior",
        title: "Designed for a cleaner, smarter tomorrow.",
        more: "Sculpted surfaces and a full-width light signature define the ES6 from every angle.",
      },
      {
        g: 1.1617,
        src: "/images/detail-interior.webp",
        alt: "NIO cabin",
        width: 618,
        height: 532,
        tag: "Interior",
        title: "Intelligent by design.",
        more: "A panoramic view, a minimalist cockpit and a central display that keeps everything within reach.",
      },
    ],
  },
  {
    sum: 3.1552,
    delay: 0.08,
    tiles: [
      {
        g: 1.5827,
        src: "/images/detail-lighting.webp",
        alt: "Front light signature",
        width: 622,
        height: 393,
        tag: "Lighting",
        title: "Precision in every detail.",
        more: "Slim adaptive LED lighting shapes a precise, unmistakable face.",
      },
      {
        g: 1.5725,
        src: "/images/detail-wheel.webp",
        alt: "Alloy wheel",
        width: 618,
        height: 393,
        tag: "Performance",
        title: "Performance in motion.",
        more: "Aerodynamic alloy wheels tuned for stability and confident, efficient handling.",
      },
    ],
  },
  {
    sum: 4.0789,
    delay: 0.16,
    tiles: [
      {
        g: 2.0461,
        src: "/images/detail-rear-light.webp",
        alt: "Rear light bar",
        width: 622,
        height: 304,
        tag: "Design",
        title: "A new light for a new era.",
        more: "A continuous light bar signs off the rear with a distinctive night-time presence.",
      },
      {
        g: 2.0329,
        src: "/images/detail-charging.webp",
        alt: "Charging port",
        width: 618,
        height: 304,
        tag: "Charging",
        title: "Charge for a better future.",
        more: "Simple, fast charging built into the design. Plug in, power up and move on.",
      },
    ],
  },
];
