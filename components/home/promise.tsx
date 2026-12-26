import Link from "next/link";
import { Title } from "../ui/title";

// What the shop stands for, beside what comes with every order.
export function Promise({ facts }: { facts: { title: string; body: string; href: string; link: string }[] }) {
  return (
    <section aria-labelledby="promise" className="bg-fog">
      <div className="wrap grid gap-12 py-16 md:py-28 lg:grid-cols-2 lg:gap-20">
        <div>
          <Title id="promise" text="No his side. No hers side." className="max-w-xl lg:text-7xl" />
          <p className="mt-6 max-w-md text-lg">Every design comes in every size we make, so you can both want the same ring.</p>
          <Link href="/about" className="mt-3 inline-flex min-h-11 items-center link">About Shawae</Link>
        </div>
        <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:border-l-2 lg:border-gold lg:pl-14">
          {facts.map((f) => <li key={f.title}><h3 className="text-lg font-semibold text-bronze">{f.title}</h3><p className="mt-1.5 max-w-xs">{f.body}</p><Link href={f.href} className="inline-flex min-h-11 items-center link">{f.link}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}
