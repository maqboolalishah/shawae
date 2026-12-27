"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { clamp, lerp, pinned, smooth, still, whileVisible } from "@/lib/motion";
import { CATEGORIES } from "@/lib/types";
import { HeroMetal } from "./hero-metal";

const HREF: Record<string, string> = { couple: "/couples" };
const LABEL: Record<string, string> = { chain: "Chains", couple: "Couples" };

// The word wears what we sell: rings like a finger, a chain that travels round it, two linked rings, a necklace.
// Each one breaks into drops and pours into the next. Drag to turn it, scroll to melt it.
// Behind it, violet pearls roll in and away again: Shawae means pearls. Ivory letters, gold jewellery.
// It runs for everyone, and the pause button stops all of it. Asking for less motion turns off the melting, not the piece.
export function LiquidHero() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [flat, setFlat] = useState(false); // no WebGL: show a picture instead
  const [stopped, setStopped] = useState(false);
  const halt = useRef(false), press = useRef<(stop: boolean) => void>(() => {});
  const go = useRef<(i: number, byHand?: boolean) => void>((i) => setAt(i));
  const cat = CATEGORIES[at];

  useEffect(() => {
    const cv = canvas.current!, h1 = title.current!, calm = still(), touch = window.matchMedia("(hover: none)").matches;
    let metal: HeroMetal, lost = false;
    try { metal = new HeroMetal(cv); } catch (e) { console.error(e); queueMicrotask(() => setFlat(true)); return; }
    let quality = 1, sharper = 1, slow = 0, frames = 0, spent = 0, watch = performance.now() + 1500, ready = false, top = 0;
    const base = "translateY(-54%)";
    const fit = () => {
      const was = h1.style.transform; h1.style.transform = base;
      metal.fit(h1, quality); top = (h1.getBoundingClientRect().top - cv.getBoundingClientRect().top) / cv.clientHeight;
      h1.style.transform = was; drawn = "";
    };
    const ro = new ResizeObserver(() => { if (ready) fit(); });
    document.fonts.ready.then(() => { ready = true; fit(); ro.observe(cv); });

    let from = -1, to = 0, t = halt.current ? 1 : 0.2, auto = 0, T = 1.2, melt = 0, drawn = "";
    const m = { x: 0, tx: 0, y: 0, ty: 0 };
    let rx = 0, ry = 0, vx = 0, vy = 0, drag: [number, number] | null = null;
    go.current = (i, byHand = true) => {
      if (byHand) auto = -10;
      if (i !== to) { if (t >= 0.5) { from = to; t = 0; } to = i; if (halt.current) t = 1; }
      setAt(i);
    };
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect(); m.tx = ((e.clientX - b.left) / b.width) * 2 - 1; m.ty = ((e.clientY - b.top) / b.height) * 2 - 1;
      if (drag) { vy += (e.clientX - drag[0]) * 0.0007; vx += (e.clientY - drag[1]) * 0.0005; drag = [e.clientX, e.clientY]; }
    };
    const down = (e: PointerEvent) => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
    const up = () => { drag = null; };
    const leave = () => { m.tx = 0; m.ty = 0; };
    cv.addEventListener("pointermove", move); cv.addEventListener("pointerdown", down); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", leave);

    // Phones drop the drawing surface when you switch apps. Build it again when they hand it back.
    const drop = (e: Event) => { e.preventDefault(); lost = true; };
    const back = () => { try { metal = new HeroMetal(cv); lost = false; if (ready) fit(); } catch { setFlat(true); } };
    cv.addEventListener("webglcontextlost", drop); cv.addEventListener("webglcontextrestored", back);

    const stop = whileVisible(cv, (dt, now) => {
      if (!ready || lost) return;
      if (halt.current) { const key = `${to}`; if (drawn === key) return; drawn = key; t = 1; } else drawn = "";
      // Too slow? Draw it less sharp. If that doesn't help (a battery saver holding the screen at 30), put it back.
      if (now > watch && (spent += dt, ++frames === 45)) {
        const each = spent / 45; frames = spent = 0;
        if (slow && each > slow * 0.88) { quality = sharper; slow = 0; watch = now + 15000; metal.sharpen(quality); }
        else if (each > 0.02 && quality > 0.5) { slow = each; sharper = quality; quality *= 0.8; metal.sharpen(quality); }
        else slow = 0;
      }
      if (!touch && !calm) melt = lerp(melt, pinned(wrap.current!), 0.14);
      if (!halt.current) {
        T += dt; auto += dt;
        if (auto > 6.5 && melt < 0.05 && !drag) { auto = 0; go.current((to + 1) % 4, false); }
      }
      t = Math.min(1, t + dt / 1.9);
      m.x = lerp(m.x, m.tx, 0.06); m.y = lerp(m.y, m.ty, 0.06);
      vx *= 0.94; vy *= 0.94; rx = clamp(rx + vx, -0.7, 0.7); ry += vy;
      if (!drag) { const full = Math.PI * 2; rx = lerp(rx, 0, 0.03); ry = lerp(ry, Math.round(ry / full) * full, 0.02); }
      const stretch = 1 + melt * 0.9, shift = melt * 0.24;
      metal.draw({ from, to, t, T, melt, rx: rx + m.y * 0.07, ry: ry + m.x * 0.14, title: { top, stretch, shift } });
      if (!calm) h1.style.transform = `translateY(calc(-54% + ${melt * 24}vh)) scaleY(${stretch})`;
      const fade = over.current!.style; fade.opacity = String(1 - smooth(0.12, 0.45, melt)); fade.visibility = melt > 0.44 ? "hidden" : "visible";
    });
    return () => {
      stop(); ro.disconnect(); ready = false;
      cv.removeEventListener("webglcontextlost", drop); cv.removeEventListener("webglcontextrestored", back);
      cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); cv.removeEventListener("pointerleave", leave);
      metal.end();
    };
  }, []);

  // The film starts once the page has loaded and rests off screen. Phones stop it for many reasons (another app, a call, low
  // power), so it tries again whenever the page comes back, and on the next touch if the phone wants one first.
  useEffect(() => {
    const v = film.current!; let near = false, begun = false;
    const run = () => { if (begun && near && !halt.current && !document.hidden) { if (v.paused) v.play().catch(() => {}); } else v.pause(); };
    v.muted = true;
    const io = new IntersectionObserver((e) => { near = e.at(-1)!.isIntersecting; run(); });
    io.observe(v);
    const begin = () => { begun = true; run(); };
    const late = setTimeout(begin, 2500);
    if (document.readyState === "complete") begin(); else window.addEventListener("load", begin, { once: true });
    const nudge = () => { if (v.paused) run(); };
    document.addEventListener("visibilitychange", run); window.addEventListener("pageshow", run);
    for (const e of ["touchend", "click"]) document.addEventListener(e, nudge, { passive: true });
    press.current = (on) => { halt.current = on; setStopped(on); run(); };
    return () => {
      clearTimeout(late); io.disconnect(); window.removeEventListener("load", begin);
      document.removeEventListener("visibilitychange", run); window.removeEventListener("pageshow", run);
      for (const e of ["touchend", "click"]) document.removeEventListener(e, nudge);
    };
  }, []);

  return (
    <section ref={wrap} aria-label="Shawae" className="relative h-svh min-h-[36rem] [@media(hover:hover)]:h-[165svh] bg-night motion-reduce:h-svh">
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-hidden text-mist">
        <picture>
          <source media="(orientation: portrait)" srcSet="/video/pearls-phone.webp" />
          {/* Plain img: already sized and compressed, and it must match the film's first frame. */}
          <img src="/video/pearls.webp" alt="" className="absolute inset-0 size-full object-cover" />
        </picture>
        <video ref={film} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} className="absolute inset-0 size-full object-cover">
          <source media="(orientation: portrait)" src="/video/pearls-phone.mp4" type="video/mp4" />
          <source src="/video/pearls.mp4" type="video/mp4" />
        </video>
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-night/65 via-[#1d1430]/12 to-night/85" />
        <h1 ref={title} aria-label="Shawae, unisex jewellery" className="display italic text-paper absolute inset-x-0 top-[39%] origin-top [transform:translateY(-54%)] pr-[0.06em] text-center text-[36vw] leading-[0.8] tracking-[-0.055em] select-none md:top-[47%] md:text-[35vw]">Shawae</h1>
        {flat ? <Image src="/pieces/drip-ring-gold-1.webp" alt="" width={900} height={900} priority className="absolute top-[42%] left-1/2 w-[min(80vw,60vh)] -translate-1/2" /> : null}
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
        <div ref={over}>
        <div className="pointer-events-none absolute inset-x-4 bottom-5 max-w-sm md:right-auto md:bottom-11 md:left-11 [&>*]:pointer-events-auto">
          <p key={cat.id} className="mb-4 text-lg text-paper md:text-xl">{cat.line}</p>
          <div className="flex items-center gap-3">
            <Link href={HREF[cat.id] ?? `/shop?type=${cat.id}`} className="btn flex-1 foil md:flex-none">Shop {(LABEL[cat.id] ?? cat.name).toLowerCase()}</Link>
            <button onClick={() => press.current(!stopped)} aria-label={stopped ? "Play the background" : "Pause the background"} className="grid size-12 shrink-0 place-items-center rounded-full border border-paper/45 text-paper transition-colors hover:bg-paper/15">
              {stopped ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div role="group" aria-label="What the word wears" className="absolute inset-x-3 bottom-36 flex items-center justify-between md:inset-x-auto md:right-11 md:bottom-9 md:flex-col md:items-end">
          {CATEGORIES.map((c, i) => <button key={c.id} aria-pressed={i === at} onClick={() => go.current(i)} className={`display italic min-h-12 px-1 text-2xl leading-tight transition-all duration-500 ease-out md:origin-right md:text-4xl ${i === at ? "scale-115 text-gold md:scale-130" : "opacity-75 hover:opacity-100"}`}>{LABEL[c.id] ?? c.name}</button>)}
        </div>
        </div>
      </div>
    </section>
  );
}
