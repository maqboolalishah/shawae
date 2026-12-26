"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toMorse } from "@/lib/morse";
import { still } from "@/lib/motion";
import { Strand } from "@/lib/strand";
import { Title } from "../ui/title";

const MAX = 12, FIRST = "Shawae";
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = document.createElement("img"); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Shawae means pearls. Type a name and it threads itself onto a strand, in Morse code.
export function PearlName() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), sheet = useRef<HTMLImageElement>(null);
  const write = useRef<(word: string) => void>(() => {});
  const [word, setWord] = useState(FIRST);
  const [note, setNote] = useState("");
  const letters = toMorse(word), empty = !letters.some((l) => l.code);

  useEffect(() => {
    const cv = canvas.current!, el = box.current!, k = cv.getContext("2d")!, strand = new Strand(), calm = still();
    let id = 0, seen = false, near = false, dead = false, last = 0, w = 0, h = 0, now = FIRST;
    const paint = (t: number) => { if (!sheet.current) return; k.clearRect(0, 0, w, h); strand.draw(k, sheet.current, t); };
    // Frames run only while the thread is moving and on screen.
    const loop = (t: number) => {
      id = 0;
      const steps = Math.min(3, Math.max(1, Math.round((t - last) / 16.7))); last = t;
      for (let i = 0; i < steps; i++) strand.step(t);
      paint(t);
      if (strand.moving && near) id = requestAnimationFrame(loop);
    };
    const go = () => { if (calm) { strand.settle(); paint(1e12); } else if (!id && near) { last = performance.now(); id = requestAnimationFrame(loop); } };
    write.current = (v) => { now = v; if (seen) { strand.string(v, performance.now(), calm ? 0 : 70); go(); } };
    const size = () => {
      if (cv.clientWidth === w && cv.clientHeight === h) return;
      w = cv.clientWidth; h = cv.clientHeight;
      const d = Math.min(devicePixelRatio, 2); cv.width = w * d; cv.height = h * d; k.setTransform(d, 0, 0, d, 0, 0);
      strand.size(w, h * (w < 700 ? 0.84 : 0.76), w < 500 ? 27 : 42, w * 0.05, h * 0.205); // ends just behind the edge of the arch strand.settle(); paint(1e12); go();
    };
    const ro = new ResizeObserver(size);
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) go(); });
    // The first name is strung when enough of the strand is in view to watch it happen.
    const first = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; first.disconnect(); seen = true; write.current(now); }, { threshold: 0.45 });
    load("/pearl-beads.webp").then((i) => { if (dead) return; sheet.current = i; ro.observe(cv); io.observe(cv); first.observe(cv); }).catch(() => {});
    let at: [number, number] | null = null;
    const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (at && !calm) { strand.push(x, y, x - at[0], y - at[1], w < 500 ? 60 : 100); if (strand.moving) go(); } at = [x, y]; };
    const out = () => { at = null; };
    el.addEventListener("pointermove", move, { passive: true }); el.addEventListener("pointerleave", out);
    return () => { dead = true; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); first.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", out); };
  }, []);

  const type = (v: string) => {
    const kept = [...v].filter((c) => c === " " || toMorse(c).length).join("").replace(/^\s+/, "").replace(/\s+/g, " ");
    setNote(kept.length < v.trimStart().replace(/\s+/g, " ").length ? "Use A to Z, numbers and &. Morse code has no pearls for the rest." : "");
    setWord(kept); write.current(kept);
  };

  // A tall picture to send: the strand and how to read it, never the answer.
  const save = async () => {
    if (!sheet.current) return;
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const k = c.getContext("2d")!, s = new Strand(), css = getComputedStyle(document.documentElement);
    k.drawImage(await load("/satin.webp"), 0, 0, 1080, 1350);
    const dusk = k.createLinearGradient(0, 800, 0, 1350); dusk.addColorStop(0, "rgb(15 14 19 / 0)"); dusk.addColorStop(1, "rgb(15 14 19 / 0.8)"); k.fillStyle = dusk; k.fillRect(0, 800, 1080, 550);
    s.string(word); s.size(1080, 800, 66); s.settle(); s.draw(k, sheet.current, 1e12);
    k.textAlign = "center"; k.fillStyle = css.getPropertyValue("--color-paper");
    k.font = `italic 400 84px ${css.getPropertyValue("--font-playfair")}`; k.fillText("This says something.", 540, 1040);
    k.font = `400 34px ${css.getPropertyValue("--font-figtree")}`; k.fillText("Round pearls are dots. Long pearls are dashes.", 540, 1105);
    k.drawImage(await load("/brand/shawae-on-dark.png"), 430, 1220, 220, 49);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    if (!blob) return setNote("The picture couldn't be made. Please try again.");
    const file = new File([blob], "shawae-pearls.png", { type: "image/png" });
    if (window.matchMedia("(hover: none)").matches && navigator.canShare?.({ files: [file] })) return void navigator.share({ files: [file] }).catch(() => {});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <section aria-labelledby="pearls" className="wrap grid gap-x-16 gap-y-9 pt-20 md:pt-32 lg:grid-cols-[1fr_minmax(0,46%)] lg:grid-rows-[1fr_auto_auto_1fr] xl:gap-x-28">
      <div className="lg:row-start-2">
        <Title id="pearls" text="Say it in pearls" className="lg:text-8xl" />
        <p className="mt-5 max-w-[42ch] text-lg md:mt-7 md:text-xl">Shawae means pearls, so we taught pearls to talk. Round ones are dots, long ones are dashes. Type a name, send it to someone, and see if they can read it.</p>
      </div>
      {/* A display bust in cloth: the same arch every piece in the shop stands in. */}
      <div className="relative lg:col-start-2 lg:row-span-4 lg:row-start-1">
        <div ref={box} className="relative aspect-4/5 touch-pan-y overflow-hidden rounded-[50%_50%_1.5rem_1.5rem/40%_40%_1.5rem_1.5rem] bg-accent">
          <Image src="/satin.webp" alt="" fill sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-night/65 to-transparent" />
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
        </div>
        <ul aria-label="How to read it" className="mt-5 flex min-h-10 flex-wrap items-end justify-center gap-x-4 gap-y-3 md:absolute md:inset-x-4 md:bottom-8 md:mt-0 md:gap-x-5 md:text-paper">
          {letters.map((l, i) => l.code ? (
            <li key={i} className="text-center"><span className="display block text-xl italic md:text-2xl">{l.char}</span>
              <span className="sr-only">{[...l.code].map((c) => (c === "." ? "dot" : "dash")).join(" ")}</span>
              <span aria-hidden="true" className="mt-1.5 flex justify-center gap-[3px]">{[...l.code].map((c, j) => <span key={j} className={`h-1.5 rounded-full bg-current ${c === "." ? "w-1.5" : "w-4"}`} />)}</span></li>
          ) : <li key={i} aria-hidden="true" className="w-1" />)}
        </ul>
      </div>
      <div className="lg:row-start-3">
        <label htmlFor="pearl-name" className="font-semibold">Type a name</label>
        <input id="pearl-name" value={word} onChange={(e) => type(e.target.value)} maxLength={MAX} autoComplete="off" spellCheck={false} aria-describedby="pearl-note" className="display block w-full max-w-xl border-b-2 border-ink/35 bg-transparent pt-1 pb-2 text-5xl italic outline-none transition-colors duration-200 focus:border-ink md:text-7xl" />
        <p id="pearl-note" role="status" className="mt-2 min-h-6 text-[15px]">{note}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-3">
          <button onClick={save} disabled={empty} className="btn foil">Save the picture</button>
          <Link href="/shop?engrave=1" className="inline-flex min-h-11 items-center link">Engrave it on a piece</Link>
        </div>
      </div>
    </section>
  );
}
