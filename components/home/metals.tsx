"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "../ui/photo";
import { useShop } from "../store/shop-provider";

const METALS = [
  { id: "silver", word: "Silver", bg: "from-[#f4f1f6] to-[#a9a3b3] text-[#2b2530]", line: "Cold, clean, goes with everything." },
  { id: "gold", word: "Gold", bg: "from-[#ffe9b0] to-[#dd9a2d] text-[#4a2600]", line: "For when silver feels shy." },
  { id: "black", word: "Black", bg: "from-[#51485a] to-[#17131b] text-[#ffd3e4]", line: "Quiet from far, loud up close." },
];

// Three doors. The one you touch swings open and its pieces fan out.
export function Metals() {
  const { catalog } = useShop();
  const [open, setOpen] = useState(0);
  return (
    <section aria-label="Shop by finish" className="flex h-[max(92svh,40rem)] flex-col overflow-hidden md:h-[88svh] md:flex-row">
      {METALS.map((m, i) => {
        const items = catalog.filter((p) => p.category !== "couple" && p.finishes.some((f) => f.id === m.id && f.photo)).filter((_, n) => n % 2 === i % 2).slice(0, 3);
        const name = catalog.flatMap((p) => p.finishes).find((f) => f.id === m.id)?.name;
        const on = open === i;
        return (
          <Link key={m.id} href={name ? `/shop?finish=${encodeURIComponent(name)}` : "/shop"} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} onFocus={() => setOpen(i)}
            onClick={(e) => { if (!on) { e.preventDefault(); setOpen(i); } }}
            className={`relative min-h-0 min-w-0 basis-0 overflow-hidden bg-linear-to-b outline-offset-[-8px] transition-[flex-grow] duration-800 ease-melt ${m.bg} ${on ? "grow-[3.4]" : "grow"}`}>
            <h2 className={`display absolute left-5 z-10 origin-left transition-all duration-800 ease-melt md:left-9 ${on ? "top-5 text-7xl md:top-9 md:text-[9vw]" : "top-4 text-5xl md:top-9 md:text-[5vw]"}`}>{m.word}</h2>
            {items.map((p, n) => (
              <span key={p.id} aria-hidden="true" className="absolute top-1/2 left-1/2 size-[min(46vw,38vh)] transition-[transform,opacity] duration-900 ease-melt md:size-[min(26vw,54vh)]"
                style={{ transform: on ? `translate(-50%, -42%) translate(${(n - 1) * 72}%, ${Math.abs(n - 1) * 16}%) rotate(${(n - 1) * 14}deg)` : `translate(-50%, -34%) rotate(${(n - 1) * 30}deg) scale(${n === 1 ? 0.7 : 0.3})`, zIndex: n === 1 ? 2 : 1, transitionDelay: `${n * 45}ms`, opacity: on || n === 1 ? 1 : 0 }}>
                <Photo src={p.finishes.find((f) => f.id === m.id)!.photo} alt="" sizes="(min-width: 768px) 26vw, 46vw" pad="p-0" />
              </span>
            ))}
            <p className={`absolute bottom-5 left-5 z-10 text-lg font-semibold transition-opacity duration-500 md:bottom-9 md:left-9 md:text-xl ${on ? "" : "opacity-0"}`}>{m.line} <span className="underline underline-offset-4">Shop {m.word.toLowerCase()}</span></p>
          </Link>
        );
      })}
    </section>
  );
}
