"use client"; // uses state + effects

import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";

type Props = {
  to: number; // final number
  suffix?: string; // "+" or "K"
};

export default function CountUp({ to, suffix = "" }: Props) {
  const [ref, shown] = useInView<HTMLElement>(); // start when visible
  const [val, setVal] = useState(0); // number currently displayed

  useEffect(() => {
    if (!shown) return; // wait until on screen
    const t0 = performance.now(); // animation start time
    let raf = 0; // requestAnimationFrame id (for cleanup)

    const frame = (now: number) => {
      const p = Math.min((now - t0) / 1600, 1); // progress 0 → 1 over 1.6 seconds
      setVal(Math.round(to * (1 - Math.pow(1 - p, 4)))); // ease-out curve
      if (p < 1) raf = requestAnimationFrame(frame); // keep going until finished
    };
    raf = requestAnimationFrame(frame); // kick off

    return () => cancelAnimationFrame(raf); // stop if unmounted
  }, [shown, to]);

  return <b ref={ref}>{shown ? `${val}${suffix}` : "0"}</b>; // styled by the parent (.counters b)
}
