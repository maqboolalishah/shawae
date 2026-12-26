import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { pick, type Filters } from "@/lib/filters";
import { rs } from "@/lib/format";
import { Photo } from "../ui/photo";
import { Title } from "../ui/title";

const IDEAS: { text: string; filters: Filters; href?: string; show: string[] }[] = [
  { text: `Under ${rs(2500)}`, filters: { mood: "gift", under: "2500" }, show: ["swallow", "crystal-point", "crane"] },
  { text: `Under ${rs(4000)}`, filters: { mood: "gift", under: "4000" }, show: ["triple-layer", "bangle-stack", "frost-ring"] },
  { text: "With their name on it", filters: { engrave: "1" }, show: ["vow-pair", "rose-pair", "orbit-pair"] },
  { text: "For the two of you", filters: { type: "couple" }, href: "/couples", show: ["moon-star", "rose-pair", "vow-pair"] },
];

// A gift guide as a plain list: what you want to spend, or what you want to say.
export function Gifts({ catalog }: { catalog: CatalogItem[] }) {
  const open = catalog.filter((p) => !p.locked);
  const rows = IDEAS.map((g) => { const items = pick(open, g.filters); return { ...g, count: items.length, faces: [...g.show.flatMap((s) => items.filter((p) => p.slug === s)), ...items.filter((p) => !g.show.includes(p.slug))].slice(0, 3) }; }).filter((r) => r.count);
  if (!rows.length) return null;
  return (
    <section aria-labelledby="gifts" className="wrap py-20 md:py-32">
      <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div><Title id="gifts" text="Find a gift" /><p className="mt-4 max-w-xs text-lg">Start with what you want to spend, or what you want to say.</p></div>
        <ul className="border-t border-gold">
          {rows.map((r) => (
            <li key={r.text} className="border-b border-gold">
              <Link href={r.href ?? `/shop?${new URLSearchParams(r.filters as Record<string, string>)}`} className="group flex items-center justify-between gap-4 py-4 md:py-5">
                <span><span className="display block text-[1.7rem] decoration-1 underline-offset-8 decoration-gold group-hover:underline md:text-5xl">{r.text}</span><span className="mt-1.5 block">{r.count} {r.count === 1 ? "piece" : "pieces"}</span></span>
                <span className="flex shrink-0 gap-2 md:gap-3">
                  {r.faces.map((p, i) => <span key={p.id} className={`relative size-18 overflow-hidden rounded-xl bg-fog md:size-28 ${i ? "max-md:hidden" : ""}`}><Photo src={p.finishes[0].photo} alt="" sizes="112px" pad="p-[10%]" /></span>)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
