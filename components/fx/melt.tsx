"use client";

import { useEffect, useId, useRef, useState } from "react";
import { still } from "@/lib/motion";
import { Photo } from "../ui/photo";

// Swaps one picture for another by melting the first and setting the second.
export function Melt({ src, alt, sizes, pad, preload, strength = 170, ms = 850, className = "" }: { src: string; alt: string; sizes: string; pad?: string; preload?: boolean; strength?: number; ms?: number; className?: string }) {
  const id = useId();
  const [pics, setPics] = useState<{ now: string; old: string | null }>({ now: src, old: null });
  if (pics.now !== src) setPics({ now: src, old: pics.now });
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<SVGFEDisplacementMapElement>(null);
  const old = pics.old;

  useEffect(() => {
    if (!old) return;
    const el = box.current!, [front, back] = [el.querySelector<HTMLElement>("[data-now]")!, el.querySelector<HTMLElement>("[data-old]")];
    if (still()) { back?.style.setProperty("opacity", "0"); return; }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms), wave = Math.sin(p * Math.PI);
      map.current?.setAttribute("scale", String(strength * wave));
      el.style.filter = p < 1 ? `url(#${CSS.escape(id)})` : "";
      front.style.opacity = String(Math.min(1, Math.max(0, p * 2.4 - 0.7)));
      front.style.transform = `scale(${0.86 + 0.14 * p})`;
      if (back) { back.style.opacity = String(Math.max(0, 1.7 - p * 2.4)); back.style.transform = `translateY(${p * 16}%) scale(${1 - 0.1 * p}, ${1 + 0.35 * p})`; }
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); el.style.filter = ""; front.style.opacity = ""; front.style.transform = ""; if (back) back.style.opacity = "0"; };
  }, [old, pics.now, id, ms, strength]);

  return (
    <>
      <svg width="0" height="0" aria-hidden="true" className="absolute"><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".007 .013" numOctaves="1" seed="4" result="n" /><feDisplacementMap ref={map} in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" /></filter></svg>
      <div ref={box} className={`absolute inset-0 ${className}`}>
        {old ? <div key={`o${old}`} data-old className="absolute inset-0 origin-top"><Photo src={old} alt="" sizes={sizes} pad={pad} /></div> : null}
        <div key={pics.now} data-now className="absolute inset-0"><Photo src={pics.now} alt={alt} sizes={sizes} pad={pad} preload={preload} /></div>
      </div>
    </>
  );
}
