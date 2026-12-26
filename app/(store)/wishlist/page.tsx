import type { Metadata } from "next";
import { Rise } from "@/components/fx/rise";
import { TOP } from "@/components/store/content-page";
import { Wishlist } from "@/components/store/wishlist";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export default function Page() {
  return <div className={TOP}><Rise as="h1" text="Want, want, want." className="mb-10 text-[15vw] md:mb-16 md:text-[10vw]" /><Wishlist /></div>;
}
