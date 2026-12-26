"use client";

import { useEffect, useRef } from "react";
import { lerp, still, whileVisible } from "@/lib/motion";

// The name again, huge. Letters swell and sink under the pointer like something soft.
export function FooterMark() {
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (still()) return;
    const el = box.current!, letters = [...el.children] as HTMLElement[], w = letters.map(() => 300);
    let x = -1, over = false, time = 0;
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); x = (e.clientX - b.left) / b.width; over = e.clientY > b.top && e.clientY < b.bottom; };
    window.addEventListener("pointermove", move, { passive: true });
    const stop = whileVisible(el, (dt) => {
      time += dt;
      const at = over ? x : 0.5 + 0.5 * Math.sin(time * 0.8);
      letters.forEach((l, i) => { const near = Math.exp(-((((i + 0.5) / letters.length - at) / 0.17) ** 2)); w[i] = lerp(w[i], 300 + 600 * near, 0.09); l.style.fontWeight = w[i].toFixed(0); l.style.transform = `translateY(${((w[i] - 300) / 600) * 7}%)`; });
    });
    return () => { stop(); window.removeEventListener("pointermove", move); };
  }, []);
  return <p ref={box} aria-hidden="true" className="display flex justify-center overflow-clip pt-[2vw] pb-[5vw] text-[31.5vw] leading-[0.95] font-light tracking-normal text-petal select-none">{[..."Shawae"].map((l, i) => <span key={i} className="inline-block -mr-[0.03em]">{l}</span>)}</p>;
}
