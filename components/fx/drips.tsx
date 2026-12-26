"use client";

import { useEffect, useRef } from "react";
import { clamp, lerp, still, whileVisible } from "@/lib/motion";

const DRIPS = [[90, 60, 70], [250, 46, 190], [400, 72, 110], [590, 40, 225], [730, 64, 90], [905, 52, 170], [1070, 76, 120], [1230, 42, 205], [1370, 58, 80]];
function draw(g: number, now: number, flip: boolean) {
  let s = "M0 0V22";
  DRIPS.forEach(([x0, w, l], i) => {
    const x = flip ? 1440 - DRIPS[DRIPS.length - 1 - i][0] : x0;
    const L = 26 + l * g * (0.75 + 0.25 * Math.sin(now / 900 + i)), r = w / 2, n = r * 0.62;
    s += `C${x - r * 1.1} 22 ${x - n} ${22 + r * 0.3} ${x - n} ${22 + r}V${Math.max(L, 22 + r)}C${x - n - 7} ${L + r * 1.3} ${x + n + 7} ${L + r * 1.3} ${x + n} ${Math.max(L, 22 + r)}V${22 + r}C${x + n} ${22 + r * 0.3} ${x + r * 1.1} 22 ${x + r * 1.5} 22`;
  });
  return `${s}H1440V0Z`;
}
// The section above, running down into this one as you scroll.
export function Drips({ from, to, flip = false }: { from: string; to: string; flip?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svg.current!, path = el.querySelector("path")!;
    let g = 0;
    if (still()) { path.setAttribute("d", draw(0.8, 0, flip)); return; }
    return whileVisible(el, (_, now) => { g = lerp(g, clamp(1.15 - el.getBoundingClientRect().top / window.innerHeight), 0.1); path.setAttribute("d", draw(g, now, flip)); });
  }, [flip]);
  return <svg ref={svg} viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" className="-mt-px block h-[clamp(6.5rem,17vw,16rem)] w-full" style={{ background: to }}><path fill={from} d={draw(0.15, 0, flip)} /></svg>;
}
