"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { CatalogItem } from "@/lib/catalog";
import { flyToBag } from "@/lib/motion";
import { describeOptions } from "@/lib/options";
import { totals } from "@/lib/totals";
import { NO_OPTIONS, type Options, type Settings } from "@/lib/types";
import type { ChatLine } from "@/lib/whatsapp";
import { LEAVE } from "../fx/curtain";

export interface Line { p: string; c: string; o: Options; q: number }
export const lineKey = (l: Omit<Line, "q">) => [l.p, l.c, l.o.size, l.o.size2, l.o.text, l.o.text2].join("|");

// A tiny localStorage-backed value, shared between tabs.
function stored<T>(key: string, none: T, ok: (v: unknown) => boolean) {
  let raw: string | null = null;
  let value = none;
  const subs = new Set<() => void>();
  const get = () => {
    let now: string | null = null;
    try { now = localStorage.getItem(key); } catch {}
    if (now !== raw) {
      raw = now;
      try { const v = JSON.parse(now ?? "null"); value = ok(v) ? v : none; } catch { value = none; }
    }
    return value;
  };
  const set = (v: T) => {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
    subs.forEach((f) => f());
  };
  const subscribe = (f: () => void) => {
    subs.add(f);
    window.addEventListener("storage", f);
    return () => { subs.delete(f); window.removeEventListener("storage", f); };
  };
  return { get, set, subscribe, server: () => none };
}
const text = (v: unknown) => typeof v === "string";
const isLine = (l: Line) => l && text(l.p) && text(l.c) && l.q > 0 && l.o && Object.keys(NO_OPTIONS).every((k) => text(l.o[k as keyof Options]));
const cart = stored<Line[]>("shawae-bag", [], (v) => Array.isArray(v) && v.every(isLine));
const wishes = stored<string[]>("shawae-wishlist", [], (v) => Array.isArray(v) && v.every(text));
export interface Promo { code: string; percent: number }
const promos = stored<Promo>("shawae-code", { code: "", percent: 0 }, (v) => Boolean(v) && text((v as Promo).code) && typeof (v as Promo).percent === "number");

export type Panel = "bag" | "search" | "menu" | null;
interface Shop {
  catalog: CatalogItem[];
  settings: Pick<Settings, "shippingFee" | "freeShippingOver" | "whatsapp" | "saleName">;
  ordersOpen: boolean; // false while there is no database to keep orders in
  chatLines: ChatLine[]; // the bag as a WhatsApp order, or empty if something in it is short on stock
  lines: { key: string; line: Line; item: CatalogItem; finish: CatalogItem["finishes"][number]; most: number }[];
  count: number;
  subtotal: number;
  sums: ReturnType<typeof totals>;
  promo: Promo;
  setPromo: (p: Promo) => void;
  add: (lines: Omit<Line, "q">[], from?: Element | null) => void;
  setQty: (key: string, q: number) => void;
  clear: () => void;
  wishlist: string[];
  toggleWish: (id: string) => void;
  panel: Panel;
  setPanel: (p: Panel) => void;
}
const Ctx = createContext<Shop | null>(null);
export const useShop = () => useContext(Ctx)!;

export function ShopProvider({ catalog, settings, ordersOpen, children }: { catalog: CatalogItem[]; settings: Shop["settings"]; ordersOpen: boolean; children: ReactNode }) {
  const raw = useSyncExternalStore(cart.subscribe, cart.get, cart.server);
  const wishlist = useSyncExternalStore(wishes.subscribe, wishes.get, wishes.server);
  const promo = useSyncExternalStore(promos.subscribe, promos.get, promos.server);
  const [panel, setPanel] = useState<Panel>(null);
  useEffect(() => {
    const close = () => setPanel(null);
    window.addEventListener(LEAVE, close);
    return () => window.removeEventListener(LEAVE, close);
  }, []);

  const value = useMemo<Shop>(() => {
    const finishOf = (l: Pick<Line, "p" | "c">) => catalog.find((x) => x.id === l.p)?.finishes.find((x) => x.id === l.c);
    // Every size of a finish draws on the same stock, so one line can only grow into what the others leave.
    const room = (all: Line[], l: Line) => Math.max(0, Math.min(20, (finishOf(l)?.stock ?? 0) - all.reduce((n, x) => n + (x !== l && x.p === l.p && x.c === l.c ? x.q : 0), 0)));
    // Lines whose product or finish is gone simply drop out.
    const lines = raw.flatMap((line) => {
      const item = catalog.find((x) => x.id === line.p), finish = finishOf(line);
      return item && finish && !item.locked ? [{ key: lineKey(line), line, item, finish, most: room(raw, line) }] : [];
    });
    const subtotal = lines.reduce((n, l) => n + l.line.q * l.item.price, 0);
    return {
      catalog, settings, ordersOpen, lines, wishlist, panel, setPanel, promo, subtotal,
      setPromo: promos.set,
      sums: totals(subtotal, { ...settings, promoCode: promo.code, promoPercent: promo.percent }, promo.code),
      chatLines: lines.some((l) => l.most < l.line.q) ? [] : lines.map(({ line, item, finish }) => ({ name: item.name, detail: [finish.name, describeOptions(line.o)].filter(Boolean).join(", "), price: item.price, qty: line.q })),
      count: lines.reduce((n, l) => n + l.line.q, 0),
      add(more, from = null) {
        const next = cart.get().map((l) => ({ ...l }));
        for (const l of more) {
          const has = next.find((x) => lineKey(x) === lineKey(l));
          if (has) has.q = Math.max(1, Math.min(has.q + 1, room(next, has)));
          else next.push({ ...l, q: 1 });
        }
        cart.set(next);
        flyToBag(finishOf(more[0])?.photo ?? "", from).then(() => setPanel("bag"));
      },
      setQty: (key, q) => cart.set(q < 1 ? cart.get().filter((l) => lineKey(l) !== key) : cart.get().map((l, _, all) => (lineKey(l) === key ? { ...l, q: Math.max(1, Math.min(q, room(all, l))) } : l))),
      clear: () => { cart.set([]); promos.set({ code: "", percent: 0 }); },
      toggleWish: (id) => wishes.set(wishes.get().includes(id) ? wishes.get().filter((x) => x !== id) : [...wishes.get(), id]),
    };
  }, [raw, wishlist, promo, catalog, settings, ordersOpen, panel]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
