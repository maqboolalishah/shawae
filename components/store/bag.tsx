"use client";

import { ArrowRight, Minus, Plus, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { checkPromo } from "@/app/actions/store";
import { rs } from "@/lib/format";
import { describeOptions } from "@/lib/options";
import { Photo } from "../ui/photo";
import { useShop } from "./shop-provider";
import { WhatsAppOrder } from "./whatsapp-order";

export function BagLines() {
  const { lines, setQty } = useShop();
  return (
    <MotionConfig reducedMotion="user">
      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {lines.map(({ key, line, item, finish, most }) => (
            <motion.li key={key} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0, x: 80, skewX: -8 }} transition={{ type: "spring", stiffness: 190, damping: 24 }} className="overflow-hidden">
              <div className="flex gap-4 py-2.5">
                <Link aria-label={item.name} href={`/product/${item.slug}?finish=${finish.id}`} className="relative block h-28 w-24 shrink-0 overflow-hidden rounded-t-full rounded-b-2xl bg-petal/60"><Photo src={finish.photo} alt="" sizes="96px" pad="p-2" /></Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0"><p className="font-semibold">{item.name}</p><p className="text-[15px] break-words">{[finish.name, describeOptions(line.o)].filter(Boolean).join(", ")}</p></div>
                    <p className="font-semibold whitespace-nowrap">{rs(item.price * line.q)}</p>
                  </div>
                  {most < line.q ? <p role="alert" className="text-[15px] font-semibold">{most ? `Only ${most} left. Lower the amount.` : "Sold out. Remove it to continue."}</p> : null}
                  <div className="flex items-center justify-between">
                    <div className="-ml-3 flex items-center">
                      <button aria-label={`One less ${item.name}`} onClick={() => setQty(key, line.q - 1)} className="grid size-11 place-items-center"><Minus size={16} /></button>
                      <span className="w-5 text-center font-semibold tabular-nums">{line.q}</span>
                      <button aria-label={`One more ${item.name}`} disabled={line.q >= most} onClick={() => setQty(key, line.q + 1)} className="grid size-11 place-items-center disabled:opacity-30"><Plus size={16} /></button>
                    </div>
                    <button aria-label={`Remove ${item.name}`} onClick={() => setQty(key, 0)} className="-mr-3 grid size-11 place-items-center"><X size={18} /></button>
                  </div>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}

export function Sums({ delivery = "Delivery" }: { delivery?: string }) {
  const { subtotal, sums, promo, setPromo } = useShop();
  const [busy, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const apply = () => start(async () => {
    const r = await checkPromo(code).catch(() => ({ ok: false as const, error: "Couldn't check that code. Try again." }));
    if (!r.ok) return setError(r.error);
    setError(""); setCode(""); setOpen(false);
    setPromo({ code: r.code, percent: r.percent });
  });
  return (
    <div>
      {promo.code ? null : open ? (
        <div className="mb-4">
          <div className="flex gap-2"><input autoFocus aria-label="Discount code" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }} className="field uppercase" /><button type="button" disabled={busy || !code.trim()} onClick={apply} className="btn bg-petal px-6">{busy ? "Checking" : "Apply"}</button></div>
          {error ? <p role="alert" className="mt-1.5 text-[15px] font-semibold">{error}</p> : null}
        </div>
      ) : <button type="button" onClick={() => setOpen(true)} className="mb-2 min-h-11 underline underline-offset-4">Add a discount code</button>}
      <dl className="grid gap-1.5">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{rs(subtotal)}</dd></div>
        {sums.discount ? <div className="flex items-center justify-between"><dt>{promo.code} <button type="button" onClick={() => setPromo({ code: "", percent: 0 })} className="ml-1 min-h-8 text-[15px] underline underline-offset-4">Remove</button></dt><dd>-{rs(sums.discount)}</dd></div> : null}
        <div className="flex justify-between"><dt>{delivery}</dt><dd>{sums.shipping ? rs(sums.shipping) : "Free"}</dd></div>
        <div className="mt-1 flex items-baseline justify-between font-semibold"><dt>Total</dt><dd className="display text-4xl">{rs(sums.total)}</dd></div>
      </dl>
    </div>
  );
}

export function BagPanel() {
  const { lines, chatLines, subtotal, sums, settings, ordersOpen, setPanel } = useShop();
  const chat = Boolean(settings.whatsapp && chatLines.length);
  const free = settings.freeShippingOver, left = free - (subtotal - sums.discount);
  if (!lines.length)
    return (
      <div className="flex flex-1 flex-col items-start justify-center gap-6 px-5 pb-20 md:px-8">
        <p className="display text-6xl">Nothing in here but air.</p>
        <Link href="/shop" onClick={() => setPanel(null)} className="btn bg-cherry text-milk">Fill it up</Link>
      </div>
    );
  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 md:px-8"><BagLines /></div>
      <div className="bg-blush px-5 pt-4 pb-5 md:px-8 md:pb-7">
        {free ? (
          <div className="mb-3">
            <p className="mb-2 text-[15px]">{left > 0 ? `${rs(left)} more and delivery is free.` : "Delivery is free on this order."}</p>
            <div className="h-2.5 overflow-hidden rounded-full bg-white"><div className="h-full origin-left rounded-full bg-pop transition-transform duration-700 ease-melt" style={{ transform: `scaleX(${Math.min(1, 1 - left / free)})` }} /></div>
          </div>
        ) : null}
        <Sums />
        <div className="mt-4 grid gap-2.5">
          {ordersOpen || !chat ? <Link href="/checkout" onClick={() => setPanel(null)} className="btn w-full bg-cherry text-milk hover:bg-wine">Check out <ArrowRight size={18} /></Link> : null}
          {chat ? <WhatsAppOrder lines={chatLines} className="bg-petal hover:bg-pop" /> : null}
        </div>
      </div>
    </>
  );
}
