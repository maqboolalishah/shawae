"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { inStock } from "@/lib/catalog";
import { rs } from "@/lib/format";
import { MOODS, type Mood } from "@/lib/types";
import { Photo } from "../ui/photo";
import { useShop } from "../store/shop-provider";

// Slide your budget and the pieces you can afford float up; the rest sink.
export function Budget() {
  const { catalog } = useShop();
  const all = catalog.filter((p) => !p.locked && inStock(p));
  const low = Math.floor(Math.min(...all.map((p) => p.price)) / 100) * 100, high = Math.ceil(Math.max(...all.map((p) => p.price)) / 100) * 100;
  const [max, setMax] = useState(3200);
  const [mood, setMood] = useState<Mood | "">("gift");
  const fits = all.filter((p) => p.price <= max && (!mood || p.moods.includes(mood))).sort((a, b) => b.price - a.price);
  if (!all.length) return null;
  return (
    <section aria-labelledby="budget" className="overflow-hidden bg-wine pt-20 pb-24 text-petal md:pt-32 md:pb-32">
      <div className="wrap">
        <h2 id="budget" className="display text-[14vw] md:text-[8.5vw]">I have <output className="not-italic tracking-[-0.05em] text-pop tabular-nums">{rs(max)}</output></h2>
        <div className="mt-8 grid items-center gap-6 md:mt-12 md:grid-cols-[1.3fr_1fr] md:gap-14">
          <input type="range" className="melt" aria-label="Your budget in rupees" min={low} max={high} step={100} value={Math.min(max, high)} aria-valuetext={rs(max)} onChange={(e) => setMax(Number(e.target.value))} style={{ "--at": `${((max - low) / (high - low)) * 100}%` } as CSSProperties} />
          <div role="group" aria-label="What is it for" className="flex flex-wrap gap-2">{MOODS.map((m) => <button key={m.id} aria-pressed={mood === m.id} onClick={() => setMood((x) => (x === m.id ? "" : m.id))} className={`h-12 rounded-full px-5 font-semibold transition-all duration-400 ease-bounce active:scale-92 ${mood === m.id ? "scale-105 bg-pop text-wine" : "bg-cherry hover:bg-[#8a0a2a]"}`}>{m.name}</button>)}</div>
        </div>
        <p aria-live="polite" className="mt-8 text-lg text-milk">{fits.length ? `${fits.length} ${fits.length === 1 ? "piece fits" : "pieces fit"}.` : "Nothing at that price yet. Slide up a little."}</p>
      </div>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 150, damping: 17 }}>
        <ul className="wrap mt-6 grid min-h-[21rem] grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {fits.slice(0, 6).map((p, i) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: 220, scale: 0.3 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 200, scale: 0.4 }}>
                <Link href={`/product/${p.slug}`} className="group block text-center">
                  <span className="relative mx-auto block aspect-square w-full overflow-hidden rounded-full bg-radial-[at_35%_25%] from-[#ffd3e4] to-pop transition-transform duration-500 ease-bounce group-hover:scale-105"><Photo src={p.finishes[i % 2 && p.finishes[1]?.stock ? 1 : 0].photo} alt="" sizes="(min-width: 1024px) 16vw, 45vw" pad="p-[13%]" className="transition-transform duration-700 ease-melt group-hover:rotate-45" /></span>
                  <span className="mt-3 block font-semibold text-milk">{p.name}</span>{rs(p.price)}
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </MotionConfig>
    </section>
  );
}
