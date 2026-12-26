import type { Metadata } from "next";
import { Drips } from "@/components/fx/drips";
import { Rise } from "@/components/fx/rise";
import { NextPour } from "@/components/home/next-pour";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ProductCard } from "@/components/store/product-card";
import { featuredDrop } from "@/lib/drops";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Next pour", description: "What's opening next at Shawae, and what just landed.", alternates: { canonical: "/drops" } };

export default async function Drops() {
  const { products, catalog, drops } = await getShop();
  const inDrop = (id: string) => catalog.filter((c) => products.find((p) => p.id === c.id)?.dropId === id);
  const next = drops.map((drop) => ({ drop, items: inDrop(drop.id).filter((p) => p.locked) })).filter((d) => d.items.length);
  const out = next.length ? null : featuredDrop(drops, catalog); // nothing coming up: show what is out
  const landed = catalog.filter((p) => !p.locked && p.id !== out?.item.id).slice(0, 8);
  return (
    <>
      {next.map(({ drop, items }, i) => (
        <div key={drop.id} className={i === 0 ? "bg-pop pt-20" : ""}>
          <NextPour drop={drop} item={items[0]} as={i === 0 ? "h1" : "h2"} />
          {items.length > 1 ? <div className="bg-pop"><div className="wrap grid grid-cols-2 gap-x-3 gap-y-10 pb-16 md:gap-x-7 lg:grid-cols-4">{items.slice(1).map((p) => <ProductCard key={p.id} item={p} />)}</div></div> : null}
        </div>
      ))}
      {out ? <div className="bg-pop pt-20"><NextPour {...out} as="h1" /></div> : null}
      {!next.length ? <section className="bg-pop text-wine"><div className="wrap py-20 md:py-32"><Rise as={out ? "h2" : "h1"} text="Next pour? Shh." className="text-[15vw] md:text-[9vw]" /><p className="mt-5 mb-8 text-xl">Leave your email and you&apos;ll know before anyone else.</p><NewsletterForm source="drops" /></div></section> : null}
      <Drips from="#ff5fa8" to="#fff5f9" />
      {landed.length ? <section aria-labelledby="landed" className="wrap pt-6 pb-24 md:pb-36"><Rise id="landed" text="Just landed" className="mb-10 text-[15vw] md:mb-14 md:text-[9vw]" /><div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-7 md:gap-y-16 lg:grid-cols-4">{landed.map((p) => <ProductCard key={p.id} item={p} />)}</div></section> : null}
    </>
  );
}
