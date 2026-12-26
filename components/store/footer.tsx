import Link from "next/link";
import { getShop } from "@/lib/store-data";
import { Wordmark } from "../wordmark";

export async function Footer() {
  const { settings: s } = await getShop();
  const cols = [
    { title: "Shop", links: [["/shop?type=ring", "Rings"], ["/shop?type=chain", "Chains"], ["/couples", "Couples sets"], ["/shop?type=pendant", "Pendants"], ["/drops", "Next pour"]] },
    { title: "Help", links: [["/size-guide", "Find your size"], ["/track", "Track an order"], ["/shipping-returns", "Delivery and returns"], ["/faq", "Questions"], ["/contact", "Contact"]] },
    { title: "Shawae", links: [["/about", "About"], ["/privacy", "Privacy"], ["/terms", "Terms"]] },
  ];
  const social = [s.instagram && [`https://instagram.com/${s.instagram}`, "Instagram"], s.tiktok && [`https://tiktok.com/@${s.tiktok}`, "TikTok"], s.whatsapp && [`https://wa.me/${s.whatsapp}`, "WhatsApp"]].filter(Boolean) as string[][];
  return (
    <footer className="overflow-hidden border-t-4 border-gold bg-night text-paper">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 pt-16 pb-10 md:grid-cols-[2fr_1fr_1fr_1fr] md:pt-20">
        <p className="col-span-2 md:col-span-1"><Wordmark stacked className="h-24" /><span className="mt-6 block max-w-xs">Unisex jewellery, made to be shared.</span></p>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-semibold text-gold">{c.title}</h2>
            <ul className="mt-2">{[...c.links, ...(c.title === "Shawae" ? social : [])].map(([href, label]) => <li key={href}><Link href={href} className="inline-block py-1.5 decoration-gold decoration-2 underline-offset-4 hover:underline">{label}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <p className="wrap pb-6 text-[15px]">© {new Date().getFullYear()} Shawae</p>
    </footer>
  );
}
