import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { LINES, pick } from "@/lib/filters";
import { Photo } from "../ui/photo";
import { Title } from "../ui/title";

// The named collections: one tall picture, two wide ones.
export function Signatures({ catalog }: { catalog: CatalogItem[] }) {
  const rows = LINES.map((l) => { const items = pick(catalog, { line: l.id }); return { ...l, items }; }).filter((r) => r.items.length);
  if (!rows.length) return null;
  return (
    <section aria-labelledby="signatures" className="wrap pb-20 md:pb-32">
      <div className="mb-8 md:mb-12"><Title id="signatures" text="The collections" /><p className="mt-4 max-w-md text-lg">Three moods, one shop. Start with one, add to it later.</p></div>
      <ul className="grid gap-3 md:gap-6 lg:grid-cols-2 lg:grid-rows-2">
        {rows.map((r, i) => (
          <li key={r.id} className={i === 0 ? "lg:row-span-2" : ""}>
            <Link href={`/shop?line=${r.id}`} className={`group relative flex h-full items-end overflow-hidden rounded-2xl ${r.light ? "bg-fog text-ink" : "bg-ink text-paper"} ${i === 0 ? "min-h-[30rem] md:min-h-[44rem]" : "min-h-72 md:min-h-84"}`}>
              <Photo src={r.photo} alt="" sizes={i === 0 ? "(min-width: 1024px) 50vw, 160vw" : "(min-width: 1024px) 50vw, 100vw"} className={`transition-transform duration-700 ease-out group-hover:scale-104 ${r.light ? "object-right" : ""}`} />
              {r.light ? null : <span aria-hidden="true" className="absolute inset-0 bg-linear-to-tr from-night/90 via-night/40 to-transparent to-75%" />}
              <span className={`relative block p-5 md:p-8 ${r.light ? "max-w-44 md:max-w-none" : ""}`}>
                <span className={`display block ${i === 0 ? "text-6xl md:text-8xl" : "text-5xl md:text-6xl"}`}>{r.name}</span>
                <span className="mt-2 block max-w-[13rem] md:max-w-xs md:mt-3 md:text-lg">{r.line}</span>
                <span className="mt-3 inline-block link">{r.items.length === 1 ? "See the piece" : `See all ${r.items.length}`}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
