import type { Metadata } from "next";
import { Title } from "@/components/ui/title";
import { Couple } from "@/components/home/couple";
import { ProductCard } from "@/components/store/product-card";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Couples sets", description: "Two pieces, one box. Sized and engraved for each of you.", alternates: { canonical: "/couples" } };
export default async function Couples() {
  const sets = (await getShop()).catalog.filter((p) => p.category === "couple");
  return (
    <>
      <Couple as="h1" />
      <section aria-labelledby="sets" className="py-20 md:py-32"><div className="wrap">
        <Title id="sets" text="All couples sets" className="" />
        <p className="mt-5 max-w-lg text-xl">Two pieces in every box, sized one at a time. For partners, best friends and the sibling you actually like.</p>
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-7 lg:grid-cols-4">{sets.map((p) => <ProductCard key={p.id} item={p} />)}</div>
      </div></section>
    </>
  );
}
