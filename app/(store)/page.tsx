import { Couple } from "@/components/home/couple";
import { Gifts } from "@/components/home/gifts";
import { LiquidHero } from "@/components/home/liquid-hero";
import { NewIn } from "@/components/home/new-in";
import { NextPour } from "@/components/home/next-pour";
import { PearlName } from "@/components/home/pearl-name";
import { Promise } from "@/components/home/promise";
import { Signatures } from "@/components/home/signatures";
import { Types } from "@/components/home/types";
import { ways } from "@/content/pages";
import { featuredDrop } from "@/lib/drops";
import { rs } from "@/lib/format";
import { getShop } from "@/lib/store-data";
import { ENGRAVE_MAX } from "@/lib/types";

export default async function Home() {
  const { catalog, drops, settings: s } = await getShop();
  const next = featuredDrop(drops, catalog);
  const facts = [
    { title: "In a gift box", body: "Every piece arrives boxed and ready to hand over.", href: "/shop?mood=gift", link: "Shop gifts" },
    { title: "Engraved for you", body: `A name, a date or a heart, up to ${ENGRAVE_MAX} characters. No extra charge.`, href: "/shop?engrave=1", link: "Pieces you can engrave" },
    { title: "Sized at home", body: "Measure a ring you already own on your screen.", href: "/size-guide", link: "Find your size" },
    { title: "Delivered in Pakistan", body: `${s.deliveryDays}, ${rs(s.shippingFee)}${s.freeShippingOver ? `, or free over ${rs(s.freeShippingOver)}` : ""}. Pay by ${ways(s)}.`, href: "/shipping-returns", link: "Delivery and returns" },
  ];
  return (
    <>
      <LiquidHero />
      <PearlName />
      <NewIn items={catalog.filter((p) => !p.locked).slice(0, 4)} />
      <Types catalog={catalog} />
      <Signatures catalog={catalog} />
      <Couple />
      <Gifts catalog={catalog} />
      <Promise facts={facts} />
      {next ? <NextPour drop={next.drop} item={next.item} /> : null}
    </>
  );
}
