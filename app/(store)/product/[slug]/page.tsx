import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Rise } from "@/components/fx/rise";
import { ProductCard } from "@/components/store/product-card";
import { ProductView } from "@/components/store/product-view";
import { ways } from "@/content/pages";
import { dropOf } from "@/lib/drops";
import { rs } from "@/lib/format";
import { SITE } from "@/lib/site";
import { getShop } from "@/lib/store-data";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ finish?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getShop()).products.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.name, description: `${p.tagline} ${p.description}`.slice(0, 155), alternates: { canonical: `/product/${slug}` }, openGraph: { title: p.name, description: p.tagline, images: p.finishes[0]?.photos.slice(0, 1) } };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { finish }] = await Promise.all([params, searchParams]);
  const { products, catalog, drops, settings: s } = await getShop();
  const product = products.find((p) => p.slug === slug);
  const item = catalog.find((p) => p.slug === slug);
  if (!product || !item) notFound();

  // Something to wear it with: other types first, then whatever suits the same occasions.
  const near = (p: (typeof catalog)[number]) => p.moods.filter((m) => product.moods.includes(m)).length + (p.category !== product.category ? 1.5 : 0);
  const more = catalog.filter((p) => p.id !== product.id && !p.locked).sort((a, b) => near(b) - near(a)).slice(0, 4);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description, brand: { "@type": "Brand", name: "Shawae" }, image: product.finishes.flatMap((c) => c.photos).map((p) => SITE + p),
    offers: { "@type": "Offer", price: product.price, priceCurrency: "PKR", url: `${SITE}/product/${slug}`, availability: `https://schema.org/${item.locked ? "PreOrder" : product.finishes.some((c) => c.stock > 0) ? "InStock" : "OutOfStock"}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ProductView
        key={product.id}
        product={product}
        saleName={s.saleName}
        start={product.finishes.find((c) => c.id === finish)?.id ?? product.finishes.find((c) => c.stock > 0)?.id ?? product.finishes[0].id}
        drop={item.locked ? dropOf(product, drops) : null}
        delivery={`${rs(s.shippingFee)}${s.freeShippingOver ? `, or free over ${rs(s.freeShippingOver)}` : ""}. Arrives in ${s.deliveryDays}.`}
        pay={`Pay by ${ways(s)}`}
        returns={s.returnDays ? `Send it back within ${s.returnDays} days if it's unworn.` : ""}
      />
      {more.length ? <section aria-labelledby="more" className="bg-petal py-20 md:py-32"><div className="wrap"><Rise id="more" text="Wear it with" className="mb-10 text-[15vw] md:mb-14 md:text-[9vw]" /><div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-7 lg:grid-cols-4">{more.map((p) => <ProductCard key={p.id} item={p} />)}</div></div></section> : null}
    </>
  );
}
