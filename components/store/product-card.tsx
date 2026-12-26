"use client";

import { Heart, Plus } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { inStock, type CatalogItem } from "@/lib/catalog";
import { dateTime, rs, saleNote } from "@/lib/format";
import { categoryOf, NO_OPTIONS } from "@/lib/types";
import { Melt } from "../fx/melt";
import { useShop } from "./shop-provider";

export function ProductCard({ item, eager = false, dark = false, prefer }: { item: CatalogItem; eager?: boolean; dark?: boolean; prefer?: string }) {
  const { add, wishlist, toggleWish, settings } = useShop();
  const [id, setId] = useState(() => item.finishes.find((c) => c.id === prefer)?.id ?? (item.finishes.find((c) => c.stock > 0) ?? item.finishes[0]).id);
  const [over, setOver] = useState(false);
  const [sizing, setSizing] = useState(false);
  const pic = useRef<HTMLDivElement>(null);
  const finish = item.finishes.find((c) => c.id === id) ?? item.finishes[0];
  const saved = wishlist.includes(item.id);
  const buyable = !item.locked && finish.stock > 0;
  const href = `/product/${item.slug}?finish=${finish.id}`;
  const note = item.locked ? `Pours ${dateTime(item.opensAt!)}` : !inStock(item) ? "Sold out" : finish.stock === 0 ? `${finish.name} is sold out` : finish.stock <= 3 ? `Only ${finish.stock} left` : saleNote(item, settings.saleName);
  const put = (size: string) => { setSizing(false); add([{ p: item.id, c: finish.id, o: { ...NO_OPTIONS, size } }], pic.current); };
  const round = "grid size-11 place-items-center rounded-full transition-transform duration-300 ease-bounce hover:scale-110 active:scale-90";
  return (
    <article className="group relative flex h-full flex-col" onPointerEnter={(e) => e.pointerType === "mouse" && setOver(true)} onPointerLeave={() => { setOver(false); setSizing(false); }}>
      <div ref={pic} className="arch relative aspect-4/5 overflow-hidden bg-linear-to-b from-[#ffd3e4] to-[#ff9cc4]">
        <Link href={href} className="absolute inset-0 outline-offset-[-8px]" aria-label={`${item.name} in ${finish.name}`}>
          <Melt src={over && finish.photo2 ? finish.photo2 : finish.photo} alt="" preload={eager} sizes="(min-width: 1024px) 25vw, 50vw" />
        </Link>
        {note ? <p className="pointer-events-none absolute inset-x-0 bottom-3.5 mx-auto w-fit max-w-[62%] rounded-full bg-white px-3 py-1 text-center text-sm font-semibold text-cherry">{note}</p> : null}
        {sizing ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-cherry/92 p-3 text-petal">
            <p className="font-semibold">{categoryOf(item.category).sizeName}</p>
            <div className="flex flex-wrap justify-center gap-1.5">{item.sizes.map((s) => <button key={s} onClick={() => put(s)} className="h-11 min-w-11 rounded-full bg-petal px-3 text-[15px] font-semibold text-wine transition-transform duration-300 ease-bounce hover:scale-110">{s.replace(" cm", "")}</button>)}</div>
          </div>
        ) : null}
      </div>
      <div className={`mt-3.5 flex items-start justify-between gap-2 ${dark ? "text-petal" : ""}`}>
        <h3 className="font-semibold"><Link href={href}>{item.name}</Link></h3>
        <p className="text-right whitespace-nowrap">{rs(item.price)}{item.compareAt ? <s className="block text-[15px]">{rs(item.compareAt)}</s> : null}</p>
      </div>
      <div className={`mt-auto flex items-center justify-between ${dark ? "text-petal" : ""}`}>
        <div className="-ml-1 flex md:-ml-1.5">
          {item.finishes.length > 1 ? item.finishes.map((c) => (
            <button key={c.id} aria-label={`${item.name} in ${c.name}`} aria-pressed={c.id === finish.id} onClick={() => setId(c.id)} className="grid h-11 w-7 place-items-center md:w-8">
              <span className={`size-5 rounded-full shadow-[inset_0_-3px_5px_rgb(0_0_0/0.25)] ring-offset-2 transition-all duration-300 ease-bounce ${dark ? "ring-offset-cherry" : "ring-offset-milk"} ${c.id === finish.id ? "scale-110 ring-2 ring-current" : ""}`} style={{ background: c.hex }} />
            </button>
          )) : null}
        </div>
        <div className="flex">
          <button aria-label={saved ? `Remove ${item.name} from wishlist` : `Save ${item.name}`} aria-pressed={saved} onClick={() => toggleWish(item.id)} className={round}><Heart size={20} fill={saved ? "currentColor" : "none"} /></button>
          {!buyable ? null : item.pair ? <Link href={href} aria-label={`Choose sizes for ${item.name}`} className={`${round} ${dark ? "bg-petal text-wine" : "bg-cherry text-milk"}`}><Plus size={20} /></Link>
            : <button aria-label={`Add ${item.name} in ${finish.name} to bag`} aria-expanded={item.sizes.length ? sizing : undefined} onClick={() => (item.sizes.length ? setSizing((x) => !x) : put(""))} className={`${round} ${dark ? "bg-petal text-wine" : "bg-cherry text-milk"}`}><Plus size={20} className={`transition-transform duration-300 ${sizing ? "rotate-45" : ""}`} /></button>}
        </div>
      </div>
    </article>
  );
}
