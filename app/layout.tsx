import type { Metadata, Viewport } from "next"; // types for page metadata
import "./globals.css"; // ONLY global styles (tokens, reset, base elements)

// <title> and <meta name="description">
export const metadata: Metadata = {
  title: "NIO — Limitless",
  description:
    "Premium minimal landing page for NIO electric vehicles. Cinematic dark hero with the word LIMITLESS behind a graphite SUV, an About section and a Products carousel with ES, EC and ET tabs.",
};

// responsive meta viewport (viewport-fit=cover = draw under phone notch)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-loading="1" locks scrolling until <Loader /> removes it
    <html lang="en" data-loading="1" suppressHydrationWarning>{[
      <head key="head">{[
        <link key="fonts-preconnect" rel="preconnect" href="https://fonts.googleapis.com" />,
        <link key="fonts-static-preconnect" rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />,
        <link key="manrope-stylesheet" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&display=swap" />,
      ]}</head>,
      <body key="body">{children}</body>,
    ]}</html>
  );
}
