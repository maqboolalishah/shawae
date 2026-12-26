import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ForWhom } from "@/components/about/for-whom";
import { Mirror } from "@/components/about/mirror";
import { Flag } from "@/components/ui/flag";
import { Title } from "@/components/ui/title";
import { about } from "@/content/pages";
import { inStock } from "@/lib/catalog";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "About", description: "An outfit isn't complete without jewellery. The story behind Shawae, a Khowar word for pearls, or jewellery. Made in Pakistan.", alternates: { canonical: "/about" } };

// The story as single words and small pictures, each knowing how far along it is.
const bits = about.story.flatMap((s) => (s.startsWith("/") ? [s] : s.split(" ")));

export default async function Page() {
  const { catalog } = await getShop();
  const picks = about.people.flatMap(([who, slug, why]) => {
    const p = catalog.find((x) => x.slug === slug && !x.locked && inStock(x));
    return p ? [{ who, why, slug, name: p.name, price: p.price, photo: (p.finishes.find((c) => c.stock > 0) ?? p.finishes[0]).photo }] : [];
  });
  return (
    <article>
      <Mirror />

      <section aria-label="Our story" className="tale bg-paper">
        <div className="wrap flex min-h-svh flex-col justify-center py-8 md:py-10">
          <p className="display text-[min(11.6vw,5.4svh)] leading-[1.14] tracking-[-0.025em] text-pretty md:text-[min(6.7vw,10.6svh)]">
            {bits.map((b, i) => {
              const at = { "--i": i / bits.length } as React.CSSProperties;
              return b.startsWith("/") ? <span key={i}><span aria-hidden="true" style={at} className="tale-pic relative inline-block h-[0.82em] w-[1.9em] overflow-hidden rounded-full align-[-0.1em]"><Image src={b} alt="" fill sizes="(min-width: 768px) 20vw, 40vw" className={`object-cover ${i < 5 ? "object-[50%_62%]" : i > 23 ? "object-[50%_46%]" : "object-[50%_64%]"}`} /></span> </span>
                : <span key={i}><span style={at} className="tale-word">{b}</span> </span>;
            })}
          </p>
          <p style={{ "--i": 1.04 } as React.CSSProperties} className="tale-word mt-6 max-w-[44ch] text-lg leading-relaxed font-medium text-bronze md:mt-10 md:ml-auto md:text-2xl md:leading-relaxed">{about.point}</p>
        </div>
      </section>

      {/* The peaks of the logo, drawn along a ridge as you arrive. */}
      <section aria-labelledby="word" className="relative flex min-h-[115svh] flex-col justify-end overflow-hidden bg-night text-paper">
        <picture>
          <source media="(max-width: 767px)" srcSet="/peaks-phone.webp" />
          <img src="/peaks.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        </picture>
        <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-night via-night/65 via-35% to-transparent to-75%" />
        <svg viewBox="0 0 1000 420" aria-hidden="true" className="absolute top-[20%] left-1/2 w-[104vw] -translate-x-1/2 overflow-visible md:top-[9%] md:w-[84vw]">
          <path className="ridge" pathLength={1} strokeDasharray={1} d="M0 420L210 40L378 335L500 185L622 335L790 40L1000 420" fill="none" stroke="var(--color-glow)" strokeWidth="5" strokeLinejoin="miter" />
          {[210, 790].map((x) => <path key={x} className="ridge-stone" d={`M${x} 192L${x + 52} 244L${x} 296L${x - 52} 244Z`} fill="var(--color-gold)" />)}
        </svg>
        <div className="wrap relative pt-[52svh] pb-14 md:pb-20">
          <p lang="khw" className="display text-[24vw] leading-[0.9] italic text-glow md:text-[15vw]">Shawae</p>
          <div className="mt-6 grid gap-5 md:mt-8 lg:grid-cols-[2fr_3fr] lg:items-start lg:gap-20">
            <h2 id="word" className="display text-3xl md:text-5xl">{about.word.title}</h2>
            <p className="max-w-[54ch] text-lg leading-relaxed md:text-xl md:leading-relaxed">{about.word.body}</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="made" className="foil">
        <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-4 py-8 md:py-10">
          <Flag className="w-20 rounded md:w-28" />
          <h2 id="made" className="display text-3xl md:text-5xl">{about.made.title}</h2>
          <p className="text-lg md:ml-auto md:text-xl">{about.made.body}</p>
        </div>
      </section>

      {picks.length ? (
        <section aria-labelledby="gift" className="wrap py-20 md:py-32">
          <Title id="gift" text={about.gift.title} className="lg:text-7xl" />
          <p className="mt-5 mb-10 text-lg leading-relaxed md:mb-14 md:text-xl">{about.gift.body}</p>
          <ForWhom picks={picks} />
          <p className="mt-12 flex flex-wrap gap-3 md:mt-16"><Link href="/shop?mood=gift" className="btn foil">See every gift</Link><Link href="/couples" className="btn border-2 border-gold hover:bg-gold/15">See couples sets</Link></p>
        </section>
      ) : null}
    </article>
  );
}
