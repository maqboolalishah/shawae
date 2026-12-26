"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { rs } from "@/lib/format";
import { categoryOf } from "@/lib/types";
import { Photo } from "../ui/photo";
import { Sheet } from "../ui/sheet";
import { BagPanel } from "./bag";
import { NAV } from "./header";
import { useShop } from "./shop-provider";

function SearchPanel() {
  const { catalog, setPanel } = useShop();
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length
    ? catalog.filter((p) => { const hay = [p.name, p.tagline, categoryOf(p.category).name, ...p.moods, ...p.finishes.map((c) => c.name)].join(" ").toLowerCase(); return words.every((w) => hay.includes(w)); })
    : catalog.slice(0, 6);
  return (
    <div className="overflow-y-auto px-5 pb-10 md:px-8">
      <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the shop" placeholder="Gold heart" className="display w-full border-b-2 border-cherry bg-transparent pb-3 text-5xl leading-tight outline-none placeholder:text-cherry/45 md:text-7xl" />
      <p aria-live="polite" className="mt-4">{words.length ? (hits.length ? `${hits.length} found` : `Nothing for "${q}". Try a finish, like gold, or a type, like ring.`) : "New in"}</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-6 md:gap-5">
        {hits.slice(0, 6).map((p) => {
          const finish = p.finishes.find((c) => words.some((w) => c.name.toLowerCase().includes(w))) ?? p.finishes[0];
          return (
            <li key={p.id}>
              <Link href={`/product/${p.slug}?finish=${finish.id}`} onClick={() => setPanel(null)} className="group block">
                <span className="arch relative block aspect-4/5 overflow-hidden bg-petal/60"><Photo src={finish.photo} alt="" sizes="200px" /></span>
                <span className="mt-2 block font-semibold">{p.name}</span>
                <span>{rs(p.price)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Panels() {
  const { panel, setPanel } = useShop();
  const path = usePathname();
  const close = () => setPanel(null);
  useEffect(() => { setPanel(null); }, [path, setPanel]);
  return (
    <>
      <Sheet title="Your bag" open={panel === "bag"} onClose={close}><BagPanel /></Sheet>
      <Sheet title="Search" side="top" open={panel === "search"} onClose={close}>{panel === "search" ? <SearchPanel /> : null}</Sheet>
      <Sheet title="Menu" side="left" open={panel === "menu"} onClose={close} className="bg-cherry text-petal">
        <nav aria-label="Menu" className="flex flex-1 flex-col justify-between overflow-y-auto px-5 pt-2 pb-8">
          <ul>{NAV.map((l) => <li key={l.href}><Link href={l.href} onClick={close} className="display block py-2 text-6xl">{l.label}</Link></li>)}</ul>
          <ul className="grid grid-cols-2 text-base text-milk">
            {[["/wishlist", "Wishlist"], ["/size-guide", "Find your size"], ["/track", "Track an order"], ["/shipping-returns", "Delivery and returns"], ["/faq", "Questions"], ["/contact", "Contact"]].map(([h, l]) => <li key={h}><Link href={h} onClick={close} className="block py-3">{l}</Link></li>)}
          </ul>
        </nav>
      </Sheet>
    </>
  );
}
