import type { Metadata } from "next";
import { Rise } from "@/components/fx/rise";
import { CheckoutForm } from "@/components/store/checkout-form";
import { TOP } from "@/components/store/content-page";
import { getShop } from "@/lib/store-data";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function Page() {
  const { settings: s } = await getShop();
  return <div className={TOP}><Rise as="h1" text="Nearly yours." className="mb-10 text-[16vw] md:mb-16 md:text-[9vw]" /><CheckoutForm cod={s.codEnabled} bank={Boolean(s.bankDetails)} card={s.cardTest} deliveryDays={s.deliveryDays} /></div>;
}
