"use client";

import Link from "next/link";
import { useState } from "react";
import { Swap } from "@/components/ui/swap";
import { rs } from "@/lib/format";

export interface Pick { who: string; why: string; slug: string; name: string; price: number; photo: string }

// Point at a person, get the piece we'd choose for them.
export function ForWhom({ picks }: { picks: Pick[] }) {
  const [at, setAt] = useState(0);
  const p = picks[at];
  return (
    <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-20">
      <ul className="flex flex-wrap gap-x-6 lg:block">
        {picks.map((x, i) => (
          <li key={x.slug} className="lg:border-t lg:border-gold lg:last:border-b">
            <button aria-pressed={i === at} onClick={() => setAt(i)} onPointerMove={(e) => e.pointerType === "mouse" && setAt(i)}
              className={`display flex min-h-12 items-center text-left text-[1.7rem] decoration-gold decoration-2 underline-offset-8 transition-[padding,color] duration-300 ease-out md:text-4xl lg:w-full lg:gap-4 lg:py-3 lg:text-7xl xl:text-8xl ${i === at ? "text-bronze italic underline lg:pl-6 lg:no-underline" : "text-ink/70 hover:text-ink"}`}>
              <span aria-hidden="true" className={`foil hidden size-5 shrink-0 rotate-45 transition-transform duration-300 lg:block ${i === at ? "" : "-ml-9 scale-0"}`} />{x.who}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        <Link href={`/product/${p.slug}`} className="group block">
          <span className="arch relative block aspect-square overflow-hidden bg-fog sm:aspect-4/5"><Swap src={p.photo} alt="" sizes="(min-width: 1024px) 40vw, 100vw" /></span>
          <span className="mt-5 block min-h-14 text-lg leading-relaxed md:text-xl">{p.why}</span>
          <span className="mt-2 flex items-baseline justify-between gap-4 text-lg"><span className="link">{p.name}</span><span className="font-semibold text-bronze">{rs(p.price)}</span></span>
        </Link>
      </div>
    </div>
  );
}
