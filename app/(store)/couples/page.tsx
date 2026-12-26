import type { Metadata } from "next";
import { Drips } from "@/components/fx/drips";
import { Rise } from "@/components/fx/rise";
import { Couple } from "@/components/home/couple";
import { ProductCard } from "@/components/store/product-card";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Couples sets", description: "Two pieces, one box. Sized and engraved for each of you.", alternates: { canonical: "/couples" } };
export default async function Couples() {
  const sets = (await getShop()).catalog.filter((p) => p.category === "couple");
  return (
    <>
      <Couple tall={false} />
      <Drips from="#ffe1ec" to="#6d0019" />
      <section aria-labelledby="sets" className="bg-cherry pb-28 text-petal md:pb-40"><div className="wrap">
        <Rise id="sets" text="Pick your matching." className="text-[14vw] md:text-[9vw]" />
        <p className="mt-5 max-w-lg text-xl text-milk">Two pieces in every box, sized one at a time. For partners, best friends and the sibling you actually like.</p>
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-7 lg:grid-cols-4">{sets.map((p) => <ProductCard key={p.id} item={p} dark />)}</div>
      </div></section>
    </>
  );
}
