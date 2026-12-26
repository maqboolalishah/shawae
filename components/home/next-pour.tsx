import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { dateTime, rs } from "@/lib/format";
import type { Drop } from "@/lib/types";
import { Countdown } from "../store/countdown";
import { NewsletterForm } from "../store/newsletter-form";
import { Photo } from "../ui/photo";
import { Title } from "../ui/title";

// The next drop, and the one place on the homepage to leave an email.
export function NextPour({ drop, item, as = "h2" }: { drop: Drop; item: CatalogItem; as?: "h1" | "h2" }) {
  const open = !item.locked, href = `/product/${item.slug}`;
  return (
    <section aria-label={drop.name} className="bg-ink text-paper">
      <div className="wrap grid items-center gap-8 py-16 md:py-24 lg:grid-cols-2 lg:gap-20">
        <Link href={href} aria-label={`See ${item.name}`} className="arch relative mx-auto block aspect-4/5 w-full max-w-sm overflow-hidden ring-1 ring-gold ring-offset-8 ring-offset-ink lg:max-w-md"><Photo src={item.finishes[0].photo} alt={item.name} sizes="(min-width: 1024px) 45vw, 100vw" pad="p-[8%]" /></Link>
        <div>
          <Title as={as} text={drop.name} />
          <p className="mt-4 max-w-md text-lg">{drop.blurb}</p>
          <p className="mt-2 font-semibold">{item.name}, {rs(item.price)}. {open ? "Out now." : `Opens ${dateTime(drop.startsAt)}.`}</p>
          {open ? <Link href={href} className="btn mt-8 foil">Get yours</Link> : <><Countdown to={drop.startsAt} className="mt-8 max-w-md [&_.display]:text-5xl [&_.display]:text-gold md:[&_.display]:text-6xl" /><div className="mt-8"><NewsletterForm source={`drop: ${drop.name}`.slice(0, 40)} label="Remind me" /></div></>}
        </div>
      </div>
    </section>
  );
}
