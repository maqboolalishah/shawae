"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { clamp, still, whileVisible } from "@/lib/motion";
import { Photo } from "../ui/photo";

export interface Fact { title: string; body: string; href: string; link: string; photo: string }
const LOOK = ["bg-cherry text-petal", "bg-pop text-wine", "bg-milk text-cherry", "bg-wine text-petal"];

// Cards that pile up as you scroll, each one pressing the last one back.
export function Stack({ facts }: { facts: Fact[] }) {
  const box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (still()) return;
    const el = box.current!, cards = [...el.children].map((c) => c.firstElementChild as HTMLElement);
    return whileVisible(el, () => {
      const tops = cards.map((c) => c.parentElement!.getBoundingClientRect().top), h = window.innerHeight;
      cards.forEach((c, i) => {
        const press = i < cards.length - 1 ? clamp(1 - (tops[i + 1] - 90) / (h * 0.8)) : 0;
        c.style.transform = `scale(${1 - press * 0.07}) rotate(${(i % 2 ? 1 : -1) * press * 2.6}deg)`;
        const pic = c.querySelector<HTMLElement>("[data-pic]")!;
        pic.style.transform = `rotate(${clamp((tops[i] - 90) / h, -1, 1) * 95}deg)`;
      });
    });
  }, []);
  return (
    <ul ref={box} className="wrap">
      {facts.map((f, i) => (
        <li key={f.title} className="sticky pb-5" style={{ top: `${5 + i * 0.9}rem` }}>
          <div className={`relative grid min-h-[68svh] origin-top overflow-hidden rounded-[2.5rem] p-6 will-change-transform md:min-h-[62svh] md:grid-cols-[1.3fr_1fr] md:p-12 ${LOOK[i % 4]}`}>
            <div className="relative z-10 flex flex-col justify-between gap-6"><h3 className="display text-6xl md:text-[7.5vw]">{f.title}</h3><div><p className="max-w-md text-xl leading-snug">{f.body}</p><Link href={f.href} className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{f.link}</Link></div></div>
            <div data-pic aria-hidden="true" className="absolute -right-[8%] bottom-[27%] size-[58vw] md:-right-[4%] md:-bottom-[14%] md:size-[min(42vw,74svh)]"><Photo src={f.photo} alt="" sizes="(min-width: 768px) 42vw, 78vw" pad="p-0" /></div>
          </div>
        </li>
      ))}
    </ul>
  );
}
