import type { Metadata } from "next";
import Link from "next/link";
import { Float, Rise } from "@/components/fx/rise";
import { ProductCard } from "@/components/store/product-card";
import { SortSelect } from "@/components/store/sort-select";
import { inStock } from "@/lib/catalog";
import { getShop } from "@/lib/store-data";
import { CATEGORIES, MOODS } from "@/lib/types";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const type = CATEGORIES.find((c) => c.id === one(sp.type));
  return { title: type?.name ?? "Shop all", description: `Unisex ${type?.name.toLowerCase() ?? "rings, chains, pendants and couples sets"} from Shawae.`, alternates: { canonical: type ? `/shop?type=${type.id}` : "/shop" } };
}

export default async function Shop({ searchParams }: Props) {
  const sp = await searchParams;
  const now = { type: one(sp.type), mood: one(sp.mood), finish: one(sp.finish), sort: one(sp.sort) };
  const all = (await getShop()).catalog;
  const link = (change: Partial<typeof now>) => {
    const q = new URLSearchParams(Object.entries({ ...now, ...change }).filter(([, v]) => v));
    return q.size ? `/shop?${q}` : "/shop";
  };
  const types = CATEGORIES.filter((c) => all.some((p) => p.category === c.id));
  const finishes = [...new Map(all.filter((p) => !now.type || p.category === now.type).flatMap((p) => p.finishes).map((c) => [c.name, c.hex]))];
  const list = all
    .filter((p) => (!now.type || p.category === now.type) && (!now.mood || p.moods.some((m) => m === now.mood)) && (!now.finish || p.finishes.some((c) => c.name === now.finish)))
    .sort((a, b) => (now.sort === "low" ? a.price - b.price : now.sort === "high" ? b.price - a.price : Number(inStock(b)) - Number(inStock(a))));
  const mood = MOODS.find((m) => m.id === now.mood), type = types.find((t) => t.id === now.type);
  const title = type?.name ?? mood?.name ?? "Everything";
  return (
    <div className="bg-milk">
      <div className="rounded-b-[2.5rem] bg-petal pt-38 pb-8 md:rounded-b-[4rem] md:pt-40 md:pb-12">
        <div className="wrap">
          <Rise key={title} as="h1" text={title} className="text-[17vw] md:text-[12vw]" />
          <p className="mt-4 text-xl">{type?.line ?? mood?.line ?? "Every piece, every finish, every body."}</p>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
            <nav aria-label="Type" className="-mx-4 flex max-w-[100vw] gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
              {[{ id: "", name: "Everything" }, ...types].map((t) => <Link key={t.id} href={link({ type: t.id, finish: "" })} scroll={false} aria-current={now.type === t.id ? "true" : undefined} className={`inline-flex h-12 items-center rounded-full px-5 font-semibold whitespace-nowrap transition-colors ${now.type === t.id ? "bg-cherry text-milk" : "bg-milk/60 hover:bg-milk"}`}>{t.name}</Link>)}
            </nav>
            <SortSelect value={now.sort} />
          </div>
        </div>
      </div>
      <div className="wrap pt-5 pb-28">
        <div className="flex flex-wrap items-center gap-x-9 gap-y-1">
          <nav aria-label="Occasion" className="-mx-4 flex max-w-[100vw] gap-6 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">{MOODS.map((m) => <Link key={m.id} href={link({ mood: now.mood === m.id ? "" : m.id })} scroll={false} aria-current={now.mood === m.id ? "true" : undefined} className="py-3 whitespace-nowrap decoration-pop decoration-3 underline-offset-8 hover:underline aria-[current]:font-semibold aria-[current]:underline">{m.name}</Link>)}</nav>
          <nav aria-label="Finish" className="-ml-2 flex flex-wrap">{finishes.map(([name, hex]) => <Link key={name} href={link({ finish: now.finish === name ? "" : name })} scroll={false} aria-label={name} title={name} aria-current={now.finish === name ? "true" : undefined} className="grid size-11 place-items-center"><span className={`size-7 rounded-full shadow-[inset_0_-4px_6px_rgb(0_0_0/0.25)] ring-offset-2 ring-offset-milk ${now.finish === name ? "ring-2 ring-cherry" : ""}`} style={{ background: hex }} /></Link>)}</nav>
          {now.type || now.mood || now.finish ? <Link href="/shop" scroll={false} className="py-3 font-semibold underline underline-offset-4">Clear all</Link> : null}
          <p aria-live="polite" className="py-3 md:ml-auto">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
        </div>
        <h2 className="sr-only">Results</h2>
        {list.length ? (
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-7 md:gap-y-16 lg:grid-cols-4">{list.map((p, i) => <Float key={`${p.id}-${now.finish}`} delay={(i % 4) * 0.06} className={i % 2 ? "lg:translate-y-0" : ""}><ProductCard item={p} eager={i < 4} prefer={p.finishes.find((f) => f.name === now.finish)?.id} /></Float>)}</div>
        ) : <div className="mt-6 rounded-[2rem] bg-blush p-8 md:p-14"><p className="display text-6xl">Nothing matches all of that.</p><Link href="/shop" className="btn mt-6 bg-cherry text-milk">Show everything</Link></div>}
      </div>
    </div>
  );
}
