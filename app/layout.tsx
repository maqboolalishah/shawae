import type { Metadata, Viewport } from "next";
import { Figtree, Playfair } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const playfair = Playfair({ variable: "--font-playfair", subsets: ["latin"], style: ["italic"], axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Shawae | Unisex jewellery", template: "%s | Shawae" },
  description: "Unisex rings, chains, pendants and couples sets that look freshly poured. Cash on delivery across Pakistan.",
  openGraph: { siteName: "Shawae", type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#6d0019" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
