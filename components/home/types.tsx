import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { rs } from "@/lib/format";
import { CATEGORIES } from "@/lib/types";
import { Photo } from "../ui/photo";
import { Title } from "../ui/title";

// The piece that stands for each type, if it is still in the shop.
const FACE = { ring: "street-band", chain: "anchor-wrap", couple: "rose-pair", pendant: "crystal-point" };

export function Types({ catalog }: { catalog: CatalogItem[] }) {
  const rows = CATEGORIES.map((c) => { const items = catalog.filter((p) => p.category === c.id); return { ...c, items, face: items.find((p) => p.slug === FACE[c.id]) ?? items[0] }; }).filter((r) => r.face);
  return (
    <section aria-labelledby="types" className="wrap pb-20 md:pb-32">
      <Title id="types" text="Shop by type" className="mb-8 md:mb-12" />
      <ul className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
        {rows.map((r) => (
          <li key={r.id}>
            <Link href={r.id === "couple" ? "/couples" : `/shop?type=${r.id}`} className="group block text-paper">
              <span className="arch relative block aspect-[3/4] overflow-hidden bg-ink ring-1 ring-gold ring-inset">
                <Photo src={r.face.finishes[0].photo} alt="" sizes="(min-width: 1024px) 24vw, 50vw" className="transition-transform duration-700 ease-out group-hover:scale-105" />
                <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-night/95 via-night/60 via-25% to-transparent to-55%" />
                <span className="absolute inset-x-0 bottom-0 px-3 pb-5 text-center md:pb-8"><span className="display block text-2xl md:text-4xl">{r.name}</span><span className="mt-2 block text-[15px] font-semibold text-glow">From {rs(Math.min(...r.items.map((p) => p.price)))}</span></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
