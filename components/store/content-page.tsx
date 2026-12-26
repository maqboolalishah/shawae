import type { Page } from "@/content/pages";
import { Title } from "@/components/ui/title";

export const TOP = "wrap min-h-[75svh] pt-42 pb-24 md:pt-44 md:pb-36";
export function ContentPage({ page }: { page: Page }) {
  return (
    <article className={TOP}>
      <Title as="h1" text={page.title} className="max-w-6xl" />
      <p className="mt-7 max-w-2xl text-xl md:text-2xl">{page.intro}</p>
      <div className="mt-14 grid gap-4 md:mt-24 md:grid-cols-2">
        {page.sections.map(([h, b]) => <div key={h}><section className={`h-full rounded-2xl p-6 md:p-9 bg-fog`}><h2 className="display text-4xl md:text-5xl">{h}</h2><p className="mt-4 max-w-[60ch] text-lg leading-relaxed">{b}</p></section></div>)}
      </div>
    </article>
  );
}
