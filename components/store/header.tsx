"use client";

import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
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

// Clear over the homepage hero, a floating pill everywhere else. Ducks away while you scroll down.
export function Header({ announcement }: { announcement: string }) {
  const { count, wishlist, setPanel } = useShop();
  const home = usePathname() === "/";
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
  const clear = home && top;
  return (
    <MotionConfig reducedMotion="user">
      <header className={`fixed inset-x-0 top-0 z-40 transition-transform duration-500 ease-melt focus-within:translate-y-0 ${hidden ? "-translate-y-[130%]" : ""}`}>
        {announcement ? <p className={`grid overflow-hidden bg-petal px-4 text-center text-[15px] font-medium text-wine transition-[max-height] duration-500 ${top ? "max-h-16" : "max-h-0"}`}><span className="py-2">{announcement}</span></p> : null}
        <div className={`mx-2 mt-2 flex h-14 items-center justify-between rounded-full px-3 transition-colors duration-500 md:mx-6 md:h-16 md:px-6 ${clear ? "text-milk" : "bg-white text-cherry shadow-[0_14px_40px_-18px_rgb(109_0_25/0.55)]"}`}>
          <div className="flex items-center gap-1 md:gap-10">
            <button aria-label="Open menu" onClick={() => setPanel("menu")} className="grid size-11 place-items-center lg:hidden"><Menu size={22} /></button>
            <Link href="/" aria-label="Shawae home"><Wordmark className="text-[1.75rem] md:text-3xl" /></Link>
            <nav aria-label="Main" className="hidden gap-7 font-medium lg:flex">
              {NAV.map((l) => <Link key={l.href} href={l.href} className="group relative py-2.5">{l.label}<span aria-hidden="true" className="absolute inset-x-0 bottom-1 h-1 origin-left scale-x-0 rounded-full bg-pop transition-transform duration-500 ease-melt group-hover:scale-x-100" /></Link>)}
            </nav>
          </div>
          <div className="flex items-center">
            <button aria-label="Search" onClick={() => setPanel("search")} className="grid size-11 place-items-center"><Search size={21} /></button>
            <Link href="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved`} className="hidden size-11 place-items-center md:grid"><Heart size={21} fill={wishlist.length ? "currentColor" : "none"} /></Link>
            <button data-bag aria-label={`Bag, ${count} ${count === 1 ? "piece" : "pieces"}`} onClick={() => setPanel("bag")} className="relative grid size-11 place-items-center">
              <ShoppingBag size={21} />
              {count ? <motion.span key={count} initial={{ scale: 2, y: -10 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 12 }} className="absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-pop px-1 text-xs font-bold text-wine">{count}</motion.span> : null}
            </button>
          </div>
        </div>
      </header>
    </MotionConfig>
  );
}
