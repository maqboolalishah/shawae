import type { Metadata } from "next";
import { Title } from "@/components/ui/title";
import { TOP } from "@/components/store/content-page";
import { Wishlist } from "@/components/store/wishlist";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export default function Page() {
  return <div className={TOP}><Title as="h1" text="Want, want, want." className="mb-10 md:mb-16" /><Wishlist /></div>;
}
