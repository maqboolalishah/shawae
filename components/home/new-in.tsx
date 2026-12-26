import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { ProductCard } from "../store/product-card";
import { Title } from "../ui/title";

export function NewIn({ items }: { items: CatalogItem[] }) {
  return (
    <section aria-labelledby="new" className="wrap py-20 md:py-32">
      <div className="mb-8 flex items-end justify-between gap-6 md:mb-12"><Title id="new" text="New in" /><Link href="/shop" className="py-2 link">See everything</Link></div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} item={p} />)}</div>
    </section>
  );
}
