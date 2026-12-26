import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";


export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };
export default function Page() {
  return <ContentPage page={pages.about()} />;
}
