"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { pour } from "@/lib/liquid";
import { clamp, pinned, smooth, still, whileVisible } from "@/lib/motion";
import { rs } from "@/lib/format";
import { CATEGORIES } from "@/lib/types";
import { Photo } from "../ui/photo";
import { useShop } from "../store/shop-provider";

const LOOK = {
  ring: { bg: "bg-cherry text-petal", btn: "bg-petal text-wine", slug: "drip-ring", href: "/shop?type=ring", word: "Rings" },
  chain: { bg: "bg-pop text-wine", btn: "bg-wine text-petal", slug: "link-up-chain", href: "/shop?type=chain", word: "Chains" },
  couple: { bg: "bg-blush text-cherry", btn: "bg-cherry text-petal", slug: "orbit-pair", href: "/couples", word: "Couples" },
  pendant: { bg: "bg-wine text-pop", btn: "bg-pop text-wine", slug: "big-feelings-pendant", href: "/shop?type=pendant", word: "Pendants" },
} as const;

// Pinned: each category is poured over the last one as you scroll.
export function Pour() {
  const { catalog } = useShop();
  const wrap = useRef<HTMLElement>(null);
  const rows = CATEGORIES.map((c) => {
    const items = catalog.filter((p) => p.category === c.id);
    return { ...c, ...LOOK[c.id], n: items.length, hero: items.find((p) => p.slug === LOOK[c.id].slug) ?? items[0], from: Math.min(...items.map((p) => p.price)) };
  }).filter((r) => r.hero);

  useEffect(() => {
    if (still()) return;
    const el = wrap.current!, panels = [...el.querySelectorAll<HTMLElement>("[data-panel]")], n = panels.length;
    return whileVisible(el, () => {
      const at = pinned(el) * (n - 0.35), w = window.innerWidth, h = panels[0].offsetHeight;
      panels.forEach((p, i) => {
        const inn = i === 0 ? 1 : clamp((at - (i - 0.75)) / 0.7), f = at - i;
        p.style.visibility = inn > 0 && f < 1.05 ? "visible" : "hidden";
        p.inert = Math.round(clamp(at + 0.1, 0, n - 1)) !== i;
        p.style.clipPath = inn < 1 ? `path("${pour(0, inn, w, h)}")` : "none";
        const pic = p.querySelector<HTMLElement>("[data-pic]")!, word = p.querySelector<HTMLElement>("[data-word]")!;
        const rise = 1 - smooth(-0.8, 0, f);
        pic.style.transform = `translateY(${rise * -60}vh) rotate(${f * 55}deg) scale(${1 + clamp(f, 0, 1) * 0.35})`;
        word.style.transform = `translateX(${(i % 2 ? -1 : 1) * f * -16}vw)`;
      });
    });
  }, [rows.length]);

  return (
    <section ref={wrap} aria-label="Shop by type" className="relative motion-reduce:!h-auto" style={{ height: `${rows.length * 105}vh` }}>
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto">
        {rows.map((r, i) => (
          <article key={r.id} data-panel className={`absolute inset-0 overflow-hidden motion-reduce:relative motion-reduce:!visible motion-reduce:h-svh ${r.bg}`} style={i ? { visibility: "hidden" } : undefined}>
            <h2 data-word className="display absolute inset-x-0 top-1/2 -mt-[0.52em] text-center leading-none whitespace-nowrap" style={{ fontSize: `${Math.min(30, 212 / r.word.length)}vw` }}>{r.word}</h2>
            <div data-pic aria-hidden="true" className="absolute top-1/2 left-1/2 -mt-[min(38vw,33vh)] -ml-[min(38vw,33vh)] size-[min(76vw,66vh)]"><Photo src={r.hero.finishes[0].photo} alt="" sizes="(min-width: 768px) 60vh, 80vw" pad="p-0" /></div>
            <div className="wrap absolute inset-x-0 bottom-0 flex flex-col gap-4 pb-7 md:flex-row md:items-end md:justify-between md:pb-12">
              <p className="max-w-xs text-xl leading-snug">{r.line}</p>
              <div className="flex items-center gap-5"><p className="hidden text-right leading-snug md:block">{r.n} designs<br />from {rs(r.from)}</p><Link href={r.href} className={`btn w-full md:w-auto ${r.btn}`}>Shop {r.word.toLowerCase()} <ArrowRight size={18} /></Link></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
