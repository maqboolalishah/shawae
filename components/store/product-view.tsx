"use client";

import { Heart, Ruler } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { dateTime, rs, saleNote } from "@/lib/format";
import { optionsError } from "@/lib/options";
import { categoryOf, ENGRAVE_MAX, NO_OPTIONS, type Drop, type Options, type Product } from "@/lib/types";
import { Swap } from "@/components/ui/swap";
import { Title } from "@/components/ui/title";
import { Photo } from "../ui/photo";
import { Countdown } from "./countdown";
import { NewsletterForm } from "./newsletter-form";
import { useShop } from "./shop-provider";
import { WhatsAppOrder } from "./whatsapp-order";

const allowed = (v: string) => v.replace(/[^\p{L}\p{M}\p{N} .&+'♥-]/gu, "").slice(0, ENGRAVE_MAX);

function Sizes({ label, sizes, value, onPick }: { label: string; sizes: string[]; value: string; onPick: (s: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {sizes.map((s) => <button key={s} type="button" aria-pressed={s === value} onClick={() => onPick(s)} className={`h-12 min-w-12 rounded-full px-4 font-semibold transition-all duration-400 ease-out ${s === value ? "foil" : "bg-fog hover:bg-mist"}`}>{s}</button>)}
      </div>
    </fieldset>
  );
}
function Engrave({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return <label className="block"><span className="mb-1.5 flex justify-between font-semibold">{label}<span className="font-normal tabular-nums">{value.length}/{ENGRAVE_MAX}</span></span><input value={value} maxLength={ENGRAVE_MAX} onChange={(e) => onChange(allowed(e.target.value))} placeholder={placeholder} className="field" /></label>;
}

export function ProductView({ product: p, start, drop, delivery, pay, returns, saleName }: { product: Product; start: string; drop: Drop | null; delivery: string; pay: string; returns: string; saleName?: string }) {
  const { add, wishlist, toggleWish, lines } = useShop();
  const [id, setId] = useState(start);
  const [shot, setShot] = useState(0);
  const [o, setO] = useState<Options>({ ...NO_OPTIONS });
  const [nudge, setNudge] = useState("");
  const picks = useRef<HTMLDivElement>(null);
  const finish = p.finishes.find((c) => c.id === id) ?? p.finishes[0];
  const photo = finish.photos[shot] ?? finish.photos[0];
  const saved = wishlist.includes(p.id);
  const inBag = lines.reduce((n, l) => n + (l.line.p === p.id && l.line.c === finish.id ? l.line.q : 0), 0);
  const none = finish.stock - inBag <= 0;
  const cat = categoryOf(p.category);
  const missing = optionsError(p, o);
  const words = [o.text, o.text2].filter(Boolean).join(" + ");
  const sizeWord = p.sizes[0]?.includes("cm") ? "length" : "size";
  const set = (k: keyof Options) => (v: string) => { setO((x) => ({ ...x, [k]: v })); setNudge(""); };
  const pick = (c: string) => {
    setId(c); setShot(0);
    window.history.replaceState(null, "", `?finish=${c}`); // shareable, without a page load
  };
  const buy = () => {
    if (missing) {
      setNudge(missing);
      picks.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    add([{ p: p.id, c: finish.id, o: { ...o, text: o.text.trim(), text2: o.text2.trim() } }]);
  };
  const label = none ? (inBag ? "You have the last of these in your bag" : `Sold out in ${finish.name}`) : `Add to bag, ${rs(p.price)}`;

  return (
    <>
      <div className="grid lg:grid-cols-[1.2fr_1fr]">
        <div className="relative overflow-hidden bg-fog lg:sticky lg:top-0 lg:h-svh">
          <div className="relative aspect-[5/6] lg:aspect-auto lg:h-full"><Swap src={photo} alt={`${p.name} in ${finish.name}`} sizes="(min-width: 1024px) 55vw, 100vw" preload pad="px-[10%] pt-[32%] pb-[23%] lg:px-[11%] lg:py-[15%]" /></div>
          {words ? <p className="display absolute inset-x-4 bottom-24 text-center text-4xl italic lg:bottom-28 lg:text-5xl">{words}</p> : null}
          {finish.photos.length > 1 ? <ul className="absolute inset-x-0 bottom-5 flex justify-center gap-2.5">{finish.photos.map((src, i) => <li key={src}><button aria-label={`Photo ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)} className={`relative block size-16 overflow-hidden rounded-full bg-paper transition-transform duration-400 ease-out ${i === shot ? "ring-3 ring-gold" : "hover:scale-108"}`}><Photo src={src} alt="" sizes="64px" pad="p-1.5" /></button></li>)}</ul> : null}
        </div>

        <div className="px-4 pt-10 pb-12 md:px-11 lg:px-16 lg:pt-36">
          <div className="flex items-start justify-between gap-4">
            <Title as="h1" text={p.name} className="" />
            <button aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={saved} onClick={() => toggleWish(p.id)} className="mt-1 grid size-12 shrink-0 place-items-center rounded-full bg-paper transition-transform duration-300 ease-out"><Heart size={21} fill={saved ? "currentColor" : "none"} /></button>
          </div>
          <p className="mt-4 text-xl">{p.tagline}</p>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-3 text-3xl font-semibold text-bronze">{rs(p.price)} {p.compareAt ? <s className="text-lg font-normal text-ink">{rs(p.compareAt)}</s> : null}{saleNote(p) ? <span className="rounded-full bg-accent px-3 py-0.5 text-[15px] text-paper">{saleNote(p, saleName)}</span> : null}</p>

          {p.finishes.length > 1 ? (
            <fieldset className="mt-8">
              <legend className="mb-2 font-semibold">Finish: <span className="font-normal">{finish.name}</span></legend>
              <div className="-ml-1.5 flex flex-wrap gap-1">
                {p.finishes.map((c) => (
                  <button key={c.id} aria-label={`${c.name}${c.stock ? "" : ", sold out"}`} aria-pressed={c.id === finish.id} onClick={() => pick(c.id)} className="relative grid size-16 place-items-center">
                    <span className={`size-12 rounded-full shadow-[inset_0_-8px_12px_rgb(0_0_0/0.28),inset_0_6px_8px_rgb(255_255_255/0.6)] ring-offset-4 ring-offset-paper transition-all duration-400 ease-out ${c.id === finish.id ? "ring-3 ring-gold" : ""} ${c.stock ? "" : "opacity-45"}`} style={{ background: c.hex }} />
                    {c.stock ? null : <span aria-hidden="true" className="absolute h-0.5 w-14 -rotate-45 bg-ink" />}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {drop ? (
            <div className="mt-9 rounded-2xl bg-ink p-6 text-mist md:p-9">
              <p className="font-semibold text-paper">Opens {dateTime(drop.startsAt)}</p>
              <Countdown to={drop.startsAt} className="mt-5 [&_.display]:text-6xl" />
              <div className="mt-7"><NewsletterForm source={`drop: ${drop.name}`.slice(0, 40)} label="Remind me" /></div>
            </div>
          ) : (
            <>
              <div ref={picks} className="mt-7 grid gap-6">
                {p.sizes.length ? <Sizes label={p.pair ? `Your ${sizeWord}` : cat.sizeName} sizes={p.sizes} value={o.size} onPick={set("size")} /> : null}
                {p.sizes.length && p.pair ? <Sizes label={`Their ${sizeWord}`} sizes={p.sizes} value={o.size2} onPick={set("size2")} /> : null}
                {p.sizes.length ? <Link href="/size-guide" className="-mt-2 inline-flex min-h-11 w-fit items-center gap-2 underline underline-offset-4"><Ruler size={18} />Not sure? Find your size</Link> : null}
                {p.engrave ? <div className={`grid gap-4 ${p.pair ? "sm:grid-cols-2" : ""}`}><Engrave label={p.pair ? "Engrave yours" : "Engrave it"} value={o.text} onChange={set("text")} placeholder="Optional" />{p.pair ? <Engrave label="Engrave theirs" value={o.text2} onChange={set("text2")} placeholder="Optional" /> : null}</div> : null}
              </div>
              {nudge ? <p role="alert" className="mt-5 rounded-2xl bg-ink px-5 py-3 font-semibold text-paper">{nudge}</p> : null}
              <button onClick={buy} disabled={none} className="btn mt-7 min-h-16 w-full foil text-lg">{label}</button>
              {none || missing ? null : <WhatsAppOrder className="mt-3 bg-mist hover:bg-steel" lines={[{ name: p.name, detail: [finish.name, [o.size, o.size2].filter(Boolean).join(" and "), words && `engraved ${words}`].filter(Boolean).join(", "), price: p.price, qty: 1 }]} />}
              {!none && finish.stock <= 5 ? <p className="mt-3 text-center font-semibold">Only {finish.stock} left in {finish.name}.</p> : null}
            </>
          )}

          <p className="mt-10 max-w-[58ch] text-lg leading-relaxed">{p.description}</p>
          <div className="mt-8 divide-y divide-gold border-y border-gold">
            {([["Details", [p.material && `Material: ${p.material}`, ...p.details]], ["Delivery and payment", [delivery, pay && `${pay}.`]], ["Returns", [returns, p.engrave && returns && "Engraved pieces can only come back if they arrive damaged or wrong."]]] as const).map(([title, list]) => list.some(Boolean) ? (
              <details key={title} open={title === "Details"} className="group py-1">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-lg font-semibold">{title}<span aria-hidden="true" className="text-3xl font-normal text-bronze transition-transform duration-400 ease-out group-open:rotate-45">+</span></summary>
                <ul className="pb-5 leading-relaxed">{list.filter(Boolean).map((r) => <li key={r as string}>{r}</li>)}</ul>
              </details>
            ) : null)}
          </div>
        </div>
      </div>
      {!drop && !none ? <div className="sticky bottom-0 z-30 bg-paper/95 p-3 lg:hidden"><button onClick={buy} className="btn w-full foil">{missing && p.sizes.length ? `Choose ${p.pair ? `both ${sizeWord}s` : `a ${sizeWord}`}` : label}</button></div> : null}
    </>
  );
}
