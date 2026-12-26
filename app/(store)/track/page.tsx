import type { Metadata } from "next";
import { Title } from "@/components/ui/title";
import { TOP } from "@/components/store/content-page";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = { title: "Track an order", alternates: { canonical: "/track" } };
export default function Page() {
  return <div className={TOP}><Title as="h1" text="Where's my shiny thing?" className="max-w-5xl" /><p className="mt-6 mb-8 text-xl">Use the order number and the phone number you ordered with.</p><TrackForm /></div>;
}
