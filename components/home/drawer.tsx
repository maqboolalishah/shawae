"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, type Category } from "@/lib/types";
import { Rise } from "../fx/rise";
import { ProductCard } from "../store/product-card";
import { useShop } from "../store/shop-provider";

// The shop in one drawer. Changing the filter shuffles the pieces to their new places.
export function Drawer() {
  const { catalog } = useShop();
  const [type, setType] = useState<Category | "">("");
  const pool = catalog.filter((p) => !p.locked && (!type || p.category === type));
  // "Everything" mixes the types instead of listing one after another.
  const items = (type ? pool : [...pool].sort((a, b) => a.name.length - b.name.length || a.id.localeCompare(b.id))).slice(0, 8);
  const tabs = [{ id: "" as const, name: "Everything" }, ...CATEGORIES];
  return (
    <section aria-labelledby="drawer" className="bg-milk pt-6 pb-24 md:pb-36">
      <div className="wrap">
        <Rise id="drawer" text="Open the drawer." className="text-[15vw] md:text-[10vw]" />
        <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 190, damping: 25 }}>
          <div role="group" aria-label="Filter by type" className="-mx-4 mt-8 mb-10 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:mb-14 md:px-0">
            {tabs.map((t) => <button key={t.id} aria-pressed={type === t.id} onClick={() => setType(t.id)} className={`relative h-12 rounded-full px-5 font-semibold whitespace-nowrap transition-colors duration-300 ${type === t.id ? "text-milk" : ""}`}>{type === t.id ? <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-cherry" /> : null}<span className="relative">{t.name}</span></button>)}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-7 md:gap-y-16 lg:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.map((p) => <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.5, rotate: -14 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6, y: 90, rotate: 12 }}><ProductCard item={p} /></motion.li>)}
            </AnimatePresence>
          </ul>
        </MotionConfig>
        <p className="mt-14 text-center"><Link href={type ? `/shop?type=${type}` : "/shop"} className="btn min-h-16 bg-cherry px-10 text-lg text-milk hover:bg-wine">See all {type ? CATEGORIES.find((c) => c.id === type)!.name.toLowerCase() : catalog.length}</Link></p>
      </div>
    </section>
  );
}
