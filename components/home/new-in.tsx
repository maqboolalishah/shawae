"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { clamp, still, whileVisible } from "@/lib/motion";
import { Rise } from "../fx/rise";
import { ProductCard } from "../store/product-card";
import { useShop } from "../store/shop-provider";

// The newest pieces on a rail. Cards swing with the speed you move them.
export function NewIn() {
  const { catalog } = useShop();
  const rail = useRef<HTMLUListElement>(null);
  const items = catalog.filter((p) => !p.locked).slice(0, 9);
  useEffect(() => {
    const el = rail.current!;
    let drag: { x: number; left: number; moved: boolean } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType === "mouse" && e.button === 0) drag = { x: e.clientX, left: el.scrollLeft, moved: false }; };
    const move = (e: PointerEvent) => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 6 && !drag.moved) { drag.moved = true; el.setPointerCapture(e.pointerId); } if (drag.moved) el.scrollLeft = drag.left - d; };
    let block = false;
    const up = () => { block = Boolean(drag?.moved); drag = null; setTimeout(() => { block = false; }, 0); };
    const click = (e: MouseEvent) => { if (block) { e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("click", click, true);
    const cards = [...el.children] as HTMLElement[], sway = cards.map(() => ({ a: 0, v: 0 }));
    let last = el.scrollLeft;
    const stop = still() ? () => {} : whileVisible(el, () => {
      const v = clamp((el.scrollLeft - last) * 0.05, -3, 3); last = el.scrollLeft;
      sway.forEach((s, i) => { s.v = (s.v + v * (0.25 + 0.05 * (i % 4)) - s.a * 0.04) * 0.93; s.a = clamp(s.a + s.v, -13, 13); cards[i].style.transform = Math.abs(s.a) > 0.02 ? `rotate(${s.a.toFixed(2)}deg)` : ""; });
    });
    return () => { stop(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("click", click, true); };
  }, []);
  const push = (d: number) => rail.current!.scrollBy({ left: d * rail.current!.clientWidth * 0.7, behavior: "smooth" });
  return (
    <section aria-labelledby="new" className="overflow-hidden bg-petal pt-10 pb-20 md:pt-16 md:pb-32">
      <div className="wrap flex items-end justify-between gap-6">
        <Rise id="new" text="Still warm." className="text-[19vw] md:text-[11vw]" />
        <div className="hidden gap-2 pb-4 md:flex">{([[-1, "Back", ArrowLeft], [1, "Forward", ArrowRight]] as const).map(([d, l, Icon]) => <button key={l} aria-label={l} onClick={() => push(d)} className="grid size-14 place-items-center rounded-full bg-cherry text-petal transition-transform duration-300 ease-bounce hover:scale-110 active:scale-90"><Icon /></button>)}</div>
      </div>
      <ul ref={rail} className="mt-8 flex cursor-grab gap-4 overflow-x-auto px-4 pt-4 pb-6 [scrollbar-width:none] active:cursor-grabbing md:mt-12 md:gap-8 md:px-11 [&_img]:pointer-events-none">
        {items.map((p, i) => <li key={p.id} className={`w-[62vw] shrink-0 origin-top sm:w-72 lg:w-[21vw] ${i % 2 ? "md:mt-16" : ""}`}><ProductCard item={p} /></li>)}
        <li className="grid w-[62vw] shrink-0 origin-top place-items-center sm:w-72"><Link href="/shop" className="group grid aspect-square w-full place-items-center rounded-full bg-cherry text-petal transition-transform duration-500 ease-bounce hover:scale-105"><span className="display text-5xl">See it all</span></Link></li>
      </ul>
    </section>
  );
}
