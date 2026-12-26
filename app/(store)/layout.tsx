import { connection } from "next/server";
import { Curtain } from "@/components/fx/curtain";
import { SmoothScroll } from "@/components/fx/smooth-scroll";
import { Footer } from "@/components/store/footer";
import { Header } from "@/components/store/header";
import { Panels } from "@/components/store/panels";
import { ShopProvider } from "@/components/store/shop-provider";
import { SHOWCASE } from "@/lib/data";
import { getShop } from "@/lib/store-data";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  await connection(); // stock and drops change, so pages are always fresh
  const { catalog, settings: s } = await getShop();
  return (
    <ShopProvider catalog={catalog} settings={{ shippingFee: s.shippingFee, freeShippingOver: s.freeShippingOver, whatsapp: s.whatsapp, saleName: s.saleName }} ordersOpen={!SHOWCASE}>
      <a href="#main" className="sr-only z-50 rounded-full bg-pop px-5 py-3 font-semibold text-wine focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <SmoothScroll />
      <Header announcement={s.announcement} />
      <main id="main">{children}</main>
      <Footer />
      <Panels />
      <Curtain />
    </ShopProvider>
  );
}
