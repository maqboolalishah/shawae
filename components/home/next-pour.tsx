import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { dateTime, rs } from "@/lib/format";
import type { Drop } from "@/lib/types";
import { Rise } from "../fx/rise";
import { Countdown } from "../store/countdown";
import { NewsletterForm } from "../store/newsletter-form";
import { Photo } from "../ui/photo";

// The next drop: a slow-turning piece and a clock.
export function NextPour({ drop, item, as = "h2" }: { drop: Drop; item: CatalogItem; as?: "h1" | "h2" }) {
  const open = !item.locked, href = `/product/${item.slug}`;
  return (
    <section aria-label={drop.name} className="relative overflow-hidden bg-pop text-wine">
      <div className="wrap grid items-center gap-8 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
        <Link href={href} aria-label={`See ${item.name}`} className="relative mx-auto block aspect-square w-full max-w-[40rem]">
          <span className="absolute inset-[6%] rounded-full bg-petal" />
          <span className="spin-slow absolute inset-0 block"><Photo src={item.finishes[0].photo} alt={item.name} sizes="(min-width: 768px) 50vw, 100vw" pad="p-[13%]" /></span>
        </Link>
        <div>
          <Rise as={as} text={drop.name} className="text-7xl md:text-[8.5vw]" />
          <p className="mt-5 max-w-md text-xl">{drop.blurb}</p>
          <p className="mt-2 font-semibold">{item.name}, {rs(item.price)}. {open ? "Out now." : `Opens ${dateTime(drop.startsAt)}.`}</p>
          {open ? <Link href={href} className="btn mt-8 bg-wine text-petal">Get yours</Link> : <><Countdown to={drop.startsAt} className="mt-8 max-w-xl" /><div className="mt-9"><NewsletterForm source={`drop: ${drop.name}`.slice(0, 40)} label="Wake me up" /></div></>}
        </div>
      </div>
    </section>
  );
}
