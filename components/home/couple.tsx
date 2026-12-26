"use client";

import { PencilLine } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { rs } from "@/lib/format";
import type { Metal } from "@/lib/jewels";
import { ENGRAVE_MAX, NO_OPTIONS } from "@/lib/types";
import { useShop } from "../store/shop-provider";
import { CoupleRings } from "./couple-rings";

const TINT: Record<Metal, string> = { silver: "#d5d8da", gold: "#c9973a", black: "#24272a" };
const isMetal = (m: string): m is Metal => m in TINT;
// "silver-black" is one silver ring and one black ring; "gold" is two gold ones.
function metalsOf(finish: string): readonly [Metal, Metal] {
  const [a, b = a] = finish.split("-");
  return [isMetal(a) ? a : "silver", isMetal(b) ? b : "silver"];
}
const SIDES = [
  { k: "a", who: "You", name: "Engraving on your ring", size: "Your size" },
  { k: "b", who: "Your person", name: "Engraving on their ring", size: "Their size" },
] as const;

// One stage, two halves, one for each person. The rings link across the line where the halves meet.
export function Couple({ as: Tag = "h2" }: { as?: "h1" | "h2" }) {
  const { catalog, add } = useShop();
  const item = catalog.find((p) => p.slug === "orbit-pair" && !p.locked) ?? catalog.find((p) => p.pair && p.engrave && !p.locked);
  const [names, setNames] = useState({ a: "Yours", b: "Truly" });
  const [sizes, setSizes] = useState({ a: "", b: "" });
  const [picked, setPicked] = useState("");
  const [tried, setTried] = useState(false);
  const [live, setLive] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  if (!item) return null;

  const inStock = item.finishes.filter((f) => f.stock > 0);
  const finish = inStock.find((f) => f.id === picked) ?? inStock.find((f) => f.id === "silver-black") ?? inStock[0];
  const metals = metalsOf(finish?.id ?? "silver-black");
  const wake = () => setLive(true);
  const tidy = (v: string) => v.replace(/[^\p{L}\p{M}\p{N} .&+'♥-]/gu, "").slice(0, ENGRAVE_MAX);
  const buy = () => {
    if (!finish) return;
    const missing = item.sizes.length ? SIDES.find((x) => !sizes[x.k]) : undefined;
    setTried(Boolean(missing));
    if (missing) return form.current?.querySelector<HTMLInputElement>(`input[name="couple-size-${missing.k}"]`)?.focus();
    add([{ p: item.id, c: finish.id, o: { ...NO_OPTIONS, size: sizes.a, size2: sizes.b, text: names.a.trim(), text2: names.b.trim() } }]);
  };

  return (
    <section aria-labelledby="couple" className="relative overflow-hidden bg-linear-to-r from-night from-50% to-gold to-50%">
      <div ref={form} className={`relative grid grid-cols-2 gap-y-6 pb-4 lg:gap-y-10 lg:grid-cols-[1fr_min(48vw,46rem)_1fr] lg:items-center lg:pb-10 ${Tag === "h1" ? "pt-28 md:pt-36" : "pt-16 md:pt-20"}`}>
        <Tag id="couple" className="display col-span-full grid grid-cols-2 text-[8.2vw] whitespace-nowrap lg:text-[6.4vw] 2xl:text-[6.5rem]">
          <span className="pr-[0.14em] text-end text-paper">Two rings,</span>{" "}
          <span className="pl-[0.14em] text-ink">your names.</span>
        </Tag>
        <div className="col-span-full mx-auto w-full max-w-2xl lg:order-2 lg:col-span-1 lg:max-w-none">
          <CoupleRings names={[names.a, names.b]} metals={metals} live={live || metals.join() !== "silver,black"} wake={wake} preload={Tag === "h1"} />
        </div>
        {SIDES.map(({ k, who, name, size }) => {
          const left = k === "a";
          return (
            <div key={k} className={`min-w-0 px-4 md:px-11 ${left ? "text-paper lg:order-1 lg:pr-0" : "text-ink lg:order-3 lg:pl-0 lg:text-end"}`}>
              <p className="font-semibold">{who}</p>
              <label className={`mt-1 flex items-center gap-2 border-b-[1.5px] border-current/45 focus-within:border-current ${left ? "" : "lg:flex-row-reverse"}`}>
                <input aria-label={name} value={names[k]} maxLength={ENGRAVE_MAX} autoComplete="off" spellCheck={false} placeholder="Name" onFocus={wake}
                  onChange={(e) => { const v = tidy(e.target.value); setNames((n) => ({ ...n, [k]: v })); }}
                  className={`display h-14 min-w-0 flex-1 bg-transparent italic outline-none placeholder:text-current/60 md:h-20 ${left ? "" : "lg:text-end"} ${names[k].length > 7 ? "text-xl md:text-4xl" : "text-3xl md:text-6xl"}`} />
                <PencilLine aria-hidden="true" className="size-4 shrink-0 opacity-70 md:size-5" />
              </label>
              {item.sizes.length ? (
                <fieldset className="mt-5 min-w-0" aria-describedby={tried && !sizes[k] ? `couple-need-${k}` : undefined}>
                  <legend className="w-full">{size}{sizes[k] ? <b className="font-semibold">, {sizes[k]}</b> : null}</legend>
                  <div className={`mt-2 flex flex-wrap gap-1 md:gap-2 ${left ? "" : "lg:ml-auto lg:justify-end"} lg:max-w-56`}>
                    {item.sizes.map((x) => (
                      <label key={x} className="group grid h-11 cursor-pointer place-items-center">
                        <input type="radio" name={`couple-size-${k}`} value={x} checked={sizes[k] === x} onChange={() => setSizes((s) => ({ ...s, [k]: x }))} className="peer sr-only" />
                        <span className={`grid h-9 min-w-9 place-items-center rounded-full px-1 transition-colors peer-focus-visible:outline-[2.5px] peer-focus-visible:outline-offset-2 md:h-11 md:min-w-11 ${sizes[k] === x ? (left ? "foil font-semibold" : "bg-ink font-semibold text-paper") : "group-hover:bg-current/12"}`}>{x}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              <p id={`couple-need-${k}`} role="alert" className="mt-1 min-h-6 font-semibold">{tried && item.sizes.length && !sizes[k] ? (left ? "Pick your size" : "Pick their size") : ""}</p>
            </div>
          );
        })}
      </div>
      <div className="relative px-4 pb-12 md:px-11 md:pb-14">
        <div className="mx-auto grid max-w-4xl items-center gap-5 rounded-[1.75rem] bg-paper p-5 md:grid-cols-[1fr_auto] md:rounded-full md:py-4 md:pr-4 md:pl-8">
          <div className="flex items-center justify-between gap-4 md:justify-start">
            <div role="group" aria-label="Metals" className="-ml-2 flex">
              {item.finishes.map((f) => {
                const [m, n] = metalsOf(f.id);
                return (
                  <button key={f.id} type="button" aria-label={f.stock ? f.name : `${f.name}, sold out`} aria-pressed={f.id === finish?.id} disabled={!f.stock} onClick={() => { setPicked(f.id); wake(); }} className="grid size-12 place-items-center disabled:opacity-35">
                    <span className={`size-8 rounded-full ring-ink ring-offset-3 ring-offset-paper ${f.id === finish?.id ? "ring-2" : ""}`} style={{ background: `linear-gradient(90deg, ${TINT[m]} 50%, ${TINT[n]} 50%)` }} />
                  </button>
                );
              })}
            </div>
            <p className="text-end leading-snug md:text-start"><b className="block font-semibold">{finish?.name ?? "Sold out"}</b>Engraving included</p>
          </div>
          <button type="button" onClick={buy} disabled={!finish} className="btn w-full foil md:w-auto md:px-9">{finish ? `Add the pair, ${rs(item.price)}` : "Sold out"}</button>
        </div>
        {Tag === "h2" ? <div className="mx-auto mt-3 flex max-w-4xl justify-end md:mt-5"><Link href="/couples" className="inline-flex min-h-11 items-center link decoration-ink! md:mr-8">All couples sets</Link></div> : null}
      </div>
    </section>
  );
}
