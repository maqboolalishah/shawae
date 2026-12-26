import type { Metadata } from "next";
import { Rise } from "@/components/fx/rise";
import { TOP } from "@/components/store/content-page";
import { RING_MM } from "@/lib/rings";
import { SizeFinder } from "@/components/store/size-finder";

export const metadata: Metadata = { title: "Find your ring size", description: "Measure your ring size on your screen with a bank card and a ring you already own.", alternates: { canonical: "/size-guide" } };
const CHAINS = [["40 cm", "Sits close, like a choker"], ["45 cm", "On the collarbone"], ["50 cm", "Just below the collarbone"], ["55 cm", "Upper chest, over a tee"], ["60 cm", "Middle of the chest"]];
export default function Page() {
  return (
    <div className={TOP}>
      <Rise as="h1" text="Find your size" className="mb-10 text-[16vw] md:mb-16 md:text-[11vw]" />
      <SizeFinder />
      <div className="mt-20 grid gap-14 md:grid-cols-2 md:gap-20">
        <section><h2 className="display text-5xl">Rings</h2><p className="mt-4 text-lg">Sizes are US. Measure straight across the inside. Between two? Go up one.</p>
          <table className="mt-6 w-full text-lg"><thead><tr className="text-left"><th className="py-2">Size</th><th>Across</th><th>Around</th></tr></thead><tbody>{RING_MM.map(([s, mm]) => <tr key={s} className="border-t border-cherry/25"><td className="py-3 font-semibold">{s}</td><td>{mm.toFixed(1)} mm</td><td>{(mm * Math.PI).toFixed(1)} mm</td></tr>)}</tbody></table></section>
        <section><h2 className="display text-5xl">Chains</h2><p className="mt-4 text-lg">Where each length usually lands. Necks differ, so lay a string first if you&apos;re unsure.</p>
          <table className="mt-6 w-full text-lg"><thead><tr className="text-left"><th className="py-2">Length</th><th>Where it sits</th></tr></thead><tbody>{CHAINS.map(([l, w]) => <tr key={l} className="border-t border-cherry/25"><td className="py-3 pr-4 font-semibold whitespace-nowrap">{l}</td><td>{w}</td></tr>)}</tbody></table></section>
      </div>
    </div>
  );
}
