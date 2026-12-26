import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LastPiece } from "@/components/about/last-piece";
import { ProductCard } from "@/components/store/product-card";
import { Flag } from "@/components/ui/flag";
import { Title } from "@/components/ui/title";
import { about } from "@/content/pages";
import { inStock } from "@/lib/catalog";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "About", description: "An outfit isn't complete without jewellery. The story behind Shawae, a Khowar word for pearls, or jewellery. Made in Pakistan.", alternates: { canonical: "/about" } };

const text = "max-w-[54ch] text-lg leading-relaxed md:text-xl md:leading-relaxed";

export default async function Page() {
  const { catalog } = await getShop();
  const worn = catalog.find((p) => p.slug === "triple-layer"); // the necklace in the photo you slide
  const gifts = catalog.filter((p) => p.moods.includes("gift") && !p.locked && inStock(p)), picks = [...gifts.filter((p) => p.pair).slice(0, 2), ...gifts.filter((p) => !p.pair).slice(0, 2)];
  return (
    <article>
      <header className="relative overflow-hidden bg-night text-paper lg:grid lg:min-h-svh lg:grid-cols-2">
        <div className="relative h-[78svh] min-h-[32rem] lg:order-2 lg:h-auto">
          <Image src="/photos/about-hero.webp" alt="A person in a dark embroidered kurta and silver jhumkas, looking away" fill preload sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[50%_20%]" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-night via-night/20 via-45% to-night/30 lg:bg-linear-to-r lg:from-night lg:via-night/10 lg:via-35% lg:to-transparent" />
        </div>
        <div className="relative z-10 -mt-52 px-4 pb-16 md:px-11 lg:mt-0 lg:flex lg:flex-col lg:justify-center lg:pt-24 lg:pb-12">
          <h1 className="display text-[21vw] leading-[0.88] lg:w-max lg:text-[13.5vw]">{about.title[0]}<br /><span className="italic text-glow lg:ml-[0.55em]">{about.title[1]}</span></h1>
          <p className="mt-7 max-w-md text-xl leading-relaxed lg:mt-10">{about.lead}</p>
        </div>
      </header>

      <section aria-labelledby="same" className="wrap grid items-center gap-10 py-20 md:py-32 lg:grid-cols-2 lg:gap-24">
        <div className="lg:order-2">
          <Title id="same" text={about.same.title} className="lg:text-7xl" />
          <p className={`mt-6 ${text}`}>{about.same.body}</p>
          {worn ? <Link href={`/product/${worn.slug}`} className="link mt-4 inline-flex min-h-11 items-center">{about.same.link}</Link> : null}
        </div>
        <LastPiece />
      </section>

      <section aria-label="Our story" className="bg-night text-paper">
        <div className="wrap lg:grid lg:grid-cols-[2fr_3fr] lg:gap-20">
          <div className="hidden lg:block"><div className="sticky top-0 grid h-svh place-items-center"><div className="arch-still relative aspect-4/5 w-full max-w-md overflow-hidden ring-1 ring-gold ring-offset-12 ring-offset-night"><Image src="/photos/street-band-2.webp" alt="A hand wearing a wide silver-tone ring and a watch, zipping up a jacket" fill sizes="40vw" className="object-cover" /></div></div></div>
          <ol className="py-20 md:py-28 lg:py-[22svh]">
            {about.story.map(([h, b], i) => (
              <li key={h} className={`lit ${i ? "mt-20 md:mt-28 lg:mt-[30svh]" : ""}`}>
                <h2 className={`display text-5xl md:text-7xl xl:text-8xl ${i === about.story.length - 1 ? "italic text-glow" : ""}`}>{h}</h2>
                <p className={`mt-5 ${text}`}>{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The strand is the word, drawn: it hangs from the top with the name inside it. */}
      <section aria-labelledby="word" className="relative grid aspect-[3/4] max-h-svh min-h-[36rem] w-full place-items-center overflow-hidden bg-night pb-[34%] text-center text-paper md:aspect-video md:min-h-[32rem] md:pb-[10%]">
        <picture>
          <source media="(min-width: 768px)" srcSet="/pearls.webp" />
          {/* Plain img: already sized and compressed, with a different drawing for phones. */}
          <img src="/pearls-phone.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-bottom" />
        </picture>
        <div className="relative px-4">
          <p lang="khw" className="display text-[17vw] italic text-glow md:text-[10vw]">Shawae</p>
          <h2 id="word" className="mx-auto mt-4 max-w-48 text-xl font-semibold text-balance md:max-w-none md:text-2xl">{about.word.title}</h2>
        </div>
      </section>
      <section aria-label="Where the name comes from" className="foil">
        <div className="wrap grid gap-10 py-14 md:py-20 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-20">
          <p className="display max-w-[24ch] text-3xl leading-[1.15] tracking-[-0.02em] md:text-5xl md:leading-[1.12]">{about.word.body}</p>
          <div className="flex items-center gap-5 lg:border-l-2 lg:border-ink/40 lg:pl-14">
            <Flag className="w-24 shrink-0 rounded md:w-32" />
            <div><h2 className="text-xl font-semibold md:text-2xl">{about.made.title}</h2><p className="mt-1 max-w-[26ch] text-lg">{about.made.body}</p></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="gift" className="wrap py-20 md:py-32">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-24">
          <div className="arch-still relative aspect-4/5 w-full overflow-hidden lg:max-w-lg"><Image src="/photos/about-hands.webp" alt="Two people holding hands over clear water, one wearing a ring" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" /></div>
          <div>
            <Title id="gift" text={about.gift.title} className="lg:text-7xl" />
            <p className={`mt-6 ${text}`}>{about.gift.body}</p>
            <p className="mt-8 flex flex-wrap gap-3"><Link href="/shop?mood=gift" className="btn foil">Find a gift</Link><Link href="/couples" className="btn border-2 border-gold hover:bg-gold/15">See couples sets</Link></p>
          </div>
        </div>
        {picks.length ? <><h2 className="display mt-20 text-3xl md:mt-28 md:text-5xl">Ready to give</h2><div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 lg:grid-cols-4">{picks.map((p) => <ProductCard key={p.id} item={p} />)}</div></> : null}
      </section>
    </article>
  );
}
