# NIO — Limitless (Next.js)

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Structure
```
app/
  layout.tsx            html shell, font, metadata
  page.tsx              sections in order
  globals.css           ONLY global: tokens, reset, base elements, focus ring, reduced-motion
components/             ONE .tsx per section — its CSS lives inside it (const css = `...`)
  Loader   Nav   Hero   About   Products   DetailsRows (+ detailsData.ts)   Footer
  Reveal  SplitText  CountUp  PillButton  Logo  Container   (shared pieces)
hooks/
  useInView.ts  useParallax.ts  useMagnetic.ts
public/images/          12 images
```

## How component CSS works
Each component renders `<style href="name" precedence="default">{css}</style>`.
React 19 moves it into `<head>` once and de-duplicates it, even if the component
appears many times. Class names are prefixed per component (`hero-stage`,
`products-card`, `footer-big` …) so they never clash.
