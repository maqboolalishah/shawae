import Link from "next/link";
import { Drips } from "@/components/fx/drips";
import { Rise } from "@/components/fx/rise";
import { Budget } from "@/components/home/budget";
import { ChainLab } from "@/components/home/chain-lab";
import { Couple } from "@/components/home/couple";
import { Drawer } from "@/components/home/drawer";
import { LiquidHero } from "@/components/home/liquid-hero";
import { Metals } from "@/components/home/metals";
import { NewIn } from "@/components/home/new-in";
import { NextPour } from "@/components/home/next-pour";
import { Pour } from "@/components/home/pour";
import { Ribbon } from "@/components/home/ribbon";
import { Stack, type Fact } from "@/components/home/stack";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { pages, ways } from "@/content/pages";
import { featuredDrop } from "@/lib/drops";
import { rs } from "@/lib/format";
import { getShop } from "@/lib/store-data";

const WINE = "#4a0011", PETAL = "#ffb3d1", MILK = "#fff5f9";

export default async function Home() {
  const { catalog, drops, settings: s } = await getShop();
  const next = featuredDrop(drops, catalog);
  const facts: Fact[] = [
    { title: "Pay at the door", body: `Pay by ${ways(s)}. No account needed.`, href: "/shipping-returns", link: "Payment and delivery", photo: "/pieces/heavy-link-bracelet-silver-1.webp" },
    { title: "Quick to land", body: `At your door in ${s.deliveryDays}. ${rs(s.shippingFee)} anywhere in Pakistan${s.freeShippingOver ? `, free over ${rs(s.freeShippingOver)}` : ""}.`, href: "/track", link: "Track an order", photo: "/pieces/drip-ring-black-1.webp" },
    { title: "Fits anybody", body: "Same designs, every size, for all of us. Hold a ring to your screen and we'll tell you yours.", href: "/size-guide", link: "Find your size", photo: "/pieces/halo-ring-gold-1.webp" },
    ...(s.returnDays ? [{ title: "Change your mind", body: `${s.returnDays} days to send it back, as long as it's unworn and not engraved.`, href: "/shipping-returns", link: "How returns work", photo: "/pieces/big-feelings-pendant-silver-1.webp" }] : []),
  ];
  return (
    <>
      <LiquidHero />
      <Drips from={WINE} to={PETAL} />
      <NewIn />
      <div className="relative z-10 -my-10 overflow-x-clip bg-linear-to-b from-petal from-50% to-cherry to-50% py-6 md:-my-16 md:py-10">
        <Ribbon words={["For him", "For her", "For them", "For yourself"]} className="-mx-4 rotate-2 bg-pop text-wine" />
        <Ribbon back words={["Rings", "Chains", "Couples", "Pendants"]} className="-mx-4 -mt-3 -rotate-2 bg-wine text-petal md:-mt-5" />
      </div>
      <Pour />
      <Couple />
      <ChainLab />
      <Drips from={WINE} to={MILK} flip />
      <Drawer />
      <Metals />
      <Budget />
      <Drips from={WINE} to={PETAL} />
      <section aria-labelledby="know" className="bg-petal pb-20 md:pb-32">
        <div className="wrap pt-6 pb-12 md:pb-16"><Rise id="know" text="Shiny, but serious." className="text-[14vw] md:text-[9vw]" /></div>
        <Stack facts={facts} />
      </section>
      {next ? <NextPour drop={next.drop} item={next.item} /> : null}
      <section aria-labelledby="ask" className="bg-milk py-20 md:py-32">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div><Rise id="ask" text="Ask away." className="text-[17vw] lg:text-[8vw]" /><p className="mt-5"><Link href="/faq" className="btn bg-petal hover:bg-pop">All the answers</Link></p></div>
          <div className="divide-y divide-cherry/25 border-y border-cherry/25">
            {pages.faq(s).sections.slice(0, 6).map(([q, a]) => <details key={q} name="ask" className="group"><summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-6 py-3 text-xl font-semibold md:text-2xl">{q}<span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-petal text-3xl leading-none font-normal transition-transform duration-500 ease-bounce group-open:rotate-[225deg]">+</span></summary><p className="max-w-[60ch] pb-7 text-lg leading-relaxed">{a}</p></details>)}
          </div>
        </div>
      </section>
      <section aria-labelledby="list" className="bg-milk">
        <div className="wrap flex flex-col items-center pb-10 text-center md:pb-16"><Rise id="list" text="First in line for the next melt?" className="max-w-5xl text-[13vw] md:text-[8vw]" /><div className="mt-9 flex w-full justify-center"><NewsletterForm source="homepage" /></div></div>
        <Drips from={MILK} to={WINE} flip />
      </section>
    </>
  );
}
