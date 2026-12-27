"use client";

import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "../wordmark";
import { useShop } from "./shop-provider";

export const NAV = [
  { href: "/shop?type=ring", label: "Rings" },
  { href: "/shop?type=chain", label: "Chains" },
  { href: "/couples", label: "Couples" },
  { href: "/shop?type=pendant", label: "Pendants" },
  { href: "/shop", label: "Shop all" },
];

// Clear over the home and About heroes, solid everywhere else. Ducks away while you scroll down.
export function Header({ announcement }: { announcement: string }) {
  const { count, wishlist, setPanel } = useShop();
  const over = ["/", "/about"].includes(usePathname());
  const [{ top, hidden }, set] = useState({ top: true, hidden: false });
  // Something landed in the bag: come back so you can see it.
  const [seen, setSeen] = useState(count);
  if (seen !== count) { setSeen(count); set((s) => ({ ...s, hidden: false })); }
  useEffect(() => {
    let last = window.scrollY;
    const check = () => {
      const y = window.scrollY, h = window.innerHeight;
      const next = { top: y < 40, hidden: y > h * 0.4 && y > last };
      if (Math.abs(y - last) > 4 || next.top) set((s) => (s.top === next.top && s.hidden === next.hidden ? s : next));
      last = y;
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  const clear = over && top;
  return (
      <header className={`fixed inset-x-0 top-0 z-40 transition-transform duration-300 ease-out focus-within:translate-y-0 ${hidden ? "-translate-y-full" : ""}`}>
        {announcement ? <p className={`grid overflow-hidden foil px-4 text-center text-[15px] font-medium text-ink transition-[max-height] duration-500 ${top ? "max-h-16" : "max-h-0"}`}><span className="py-2">{announcement}</span></p> : null}
        <div className={`flex h-16 items-center justify-between px-2 lg:grid lg:grid-cols-[1fr_auto_1fr] transition-colors duration-200 md:h-18 md:px-9 ${clear ? "text-paper" : "bg-paper text-ink"}`}>
          <div className="flex items-center gap-1">
            <button aria-label="Open menu" onClick={() => setPanel("menu")} className="grid size-11 place-items-center lg:hidden"><Menu size={22} /></button>
            <Link href="/" aria-label="Shawae home" className="px-2"><Wordmark className="h-[1.4rem] md:h-[1.6rem]" /></Link>
          </div>
          <nav aria-label="Main" className="hidden gap-7 font-medium lg:flex">
            {NAV.map((l) => <Link key={l.href} href={l.href} className="group relative py-2.5">{l.label}<span aria-hidden="true" className="absolute inset-x-0 bottom-2 h-0.5 bg-gold opacity-0 transition-opacity duration-200 group-hover:opacity-100" /></Link>)}
          </nav>
          <div className="flex items-center lg:justify-self-end">
            <button aria-label="Search" onClick={() => setPanel("search")} className="grid size-11 place-items-center"><Search size={21} /></button>
            <Link href="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved`} className="hidden size-11 place-items-center md:grid"><Heart size={21} fill={wishlist.length ? "currentColor" : "none"} /></Link>
            <button data-bag aria-label={`Bag, ${count} ${count === 1 ? "piece" : "pieces"}`} onClick={() => setPanel("bag")} className="relative grid size-11 place-items-center">
              <ShoppingBag size={21} />
              {count ? <span className="absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-xs font-bold text-ink">{count}</span> : null}
            </button>
          </div>
        </div>
      </header>
  );
}
