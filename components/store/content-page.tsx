import type { Page } from "@/content/pages";
import { Float, Rise } from "../fx/rise";

export const TOP = "wrap min-h-[75svh] pt-42 pb-24 md:pt-44 md:pb-36";
export function ContentPage({ page }: { page: Page }) {
  return (
    <article className={TOP}>
      <Rise as="h1" text={page.title} className="max-w-6xl text-[16vw] md:text-[10vw]" />
      <p className="mt-7 max-w-2xl text-xl md:text-2xl">{page.intro}</p>
      <div className="mt-14 grid gap-4 md:mt-24 md:grid-cols-2">
        {page.sections.map(([h, b], i) => <Float key={h} delay={(i % 2) * 0.08}><section className={`h-full rounded-[2rem] p-6 md:p-9 ${i % 3 === 1 ? "bg-petal" : "bg-blush"}`}><h2 className="display text-4xl md:text-5xl">{h}</h2><p className="mt-4 max-w-[60ch] text-lg leading-relaxed">{b}</p></section></Float>)}
      </div>
    </article>
  );
}
