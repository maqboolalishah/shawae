"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Shape, Metal } from "@/lib/jewels";
import { clamp, lerp, still, whileVisible } from "@/lib/motion";
import { rs } from "@/lib/format";
import { NO_OPTIONS } from "@/lib/types";
import { Photo } from "../ui/photo";
import { useShop } from "../store/shop-provider";

const KINDS: { slug: string; shape: Shape; finish: Metal }[] = [
  { slug: "big-feelings-pendant", shape: "heart", finish: "gold" },
  { slug: "north-pendant", shape: "star", finish: "silver" },
  { slug: "crush-pendant", shape: "flower", finish: "silver" },
  { slug: "tear-pendant", shape: "drop", finish: "silver" },
  { slug: "spark-pendant", shape: "spark", finish: "gold" },
];
const CHAIN = { slug: "link-up-chain", finish: "silver" };
const N = 47; // points along the chain
const SLOTS = [23, 17, 29, 11, 35];
interface Dot { x: number; y: number; px: number; py: number }
interface Api { hang: (i: number, on: boolean) => void }

// A chain with real physics. Pull it, swing it, hang pendants on it, buy what you made.
export function ChainLab() {
  const { catalog, add } = useShop();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  const api = useRef<Api | null>(null);
  const chain = catalog.find((p) => p.slug === CHAIN.slug && !p.locked && p.finishes.some((f) => f.id === CHAIN.finish && f.stock > 0));
  const kinds = useMemo(() => KINDS.map((k, i) => { const item = catalog.find((p) => p.slug === k.slug && !p.locked); const finish = item?.finishes.find((f) => f.id === k.finish && f.stock > 0); return item && finish ? { i, item, finish } : null; }).filter((k) => k !== null), [catalog]);
  const [on, setOn] = useState<number[]>([0, 1]);
  const [length, setLength] = useState("50 cm");
  const hung = kinds.filter((k) => on.includes(k.i));
  const hungKey = hung.map((k) => k.i).join();
  const latest = useRef(hungKey);
  useEffect(() => { latest.current = hungKey; KINDS.forEach((_, i) => api.current?.hang(i, hungKey.split(",").includes(String(i)))); }, [hungKey]);

  useEffect(() => {
    const cv = canvas.current!, calm = still();
    let dead = false, clean = () => {};
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import("@/lib/jewels").then(({ T, lightTent, metal, pendant, link, free }) => {
        if (dead) return;
        const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
        r.setPixelRatio(Math.min(devicePixelRatio, 2));
        const s = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, -20, 20);
        cam.position.z = 8; s.environment = lightTent(r);
        const mats = { silver: metal.silver(), gold: metal.gold(), black: metal.black() };
        const pts: Dot[] = Array.from({ length: N }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
        const geo = link(1.5, 0.92, 0.17);
        const links = pts.slice(1).map(() => { const o = new T.Mesh(geo, mats.silver); o.rotation.order = "ZYX"; s.add(o); return o; });
        const hangs: (Dot & { i: number; kind: number; o: InstanceType<typeof T.Group>; pop: number; a: number })[] = [];
        let wide = 1, seg = 0.05, scale = 0.13;
        const layout = () => {
          const w = cv.clientWidth, h = cv.clientHeight;
          r.setSize(w, h, false); wide = w / h; cam.left = -wide; cam.right = wide; cam.updateProjectionMatrix();
          const half = Math.min(wide * 0.66, 1.25), deep = w < 800 ? 1.08 : 1.3;
          scale = w < 800 ? 0.13 : 0.15; seg = ((2 * Math.hypot(half, deep * 1.03)) / (N - 1)) * 1.02;
          pts.forEach((p, i) => { const t = i / (N - 1); p.x = p.px = lerp(-half, half, t); p.y = p.py = 1.14 - deep * (1 - Math.abs(2 * t - 1) ** 1.7); });
          hangs.forEach((c) => { c.x = c.px = pts[c.i].x; c.y = c.py = pts[c.i].y - scale; });
          for (let i = 0; i < 160; i++) step();
        };
        let grab: Dot | null = null, pull = 0, time = 0, acc = 0;
        const mouse = { x: 0, y: 0 };
        const step = () => {
          for (const p of [...pts.slice(1, -1), ...hangs]) { const vx = (p.x - p.px) * 0.988, vy = (p.y - p.py) * 0.988; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy - 0.00062 * ("o" in p ? 2.2 : 1); }
          for (let k = 0; k < 24; k++) {
            if (grab) { grab.x = lerp(grab.x, mouse.x, 0.35); grab.y = lerp(grab.y, mouse.y, 0.35); }
            for (let i = 0; i < N - 1; i++) {
              const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, fa = i ? 1 : 0, fb = i === N - 2 ? 0 : 1, f = (d - seg) / d / (fa + fb);
              a.x += dx * f * fa; a.y += dy * f * fa; b.x -= dx * f * fb; b.y -= dy * f * fb;
            }
            for (const c of hangs) { const n = pts[c.i], dx = c.x - n.x, dy = c.y - n.y, d = Math.hypot(dx, dy) || 1e-6, f = (d - scale) / d; c.x -= dx * f * 0.6; c.y -= dy * f * 0.6; n.x += dx * f * 0.4; n.y += dy * f * 0.4; }
            for (let i = 0; i < hangs.length; i++) for (let j = i + 1; j < hangs.length; j++) { const a = hangs[i], b = hangs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; if (d < scale * 1.75) { const f = ((d - scale * 1.75) / d) * 0.25; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; } }
          }
        };
        api.current = {
          hang(kind, want) {
            const has = hangs.find((h) => h.kind === kind);
            if (has && !want) { free(has.o); s.remove(has.o); hangs.splice(hangs.indexOf(has), 1); }
            if (!has && want) {
              const i = SLOTS.find((n) => !hangs.some((h) => h.i === n))!, k = KINDS[kind], o = pendant(k.shape, metal[k.finish]());
              o.rotation.order = "ZYX"; s.add(o);
              hangs.push({ i, kind, o, x: pts[i].x + 0.04, y: pts[i].y - scale, px: pts[i].x + 0.09, py: pts[i].y - scale, pop: 0, a: 0 });
              pts.forEach((p, n) => { p.py -= 0.012 * Math.exp(-(((n - i) / 7) ** 2)); });
            }
          },
        };
        layout();
        latest.current.split(",").filter(Boolean).forEach((i) => api.current!.hang(Number(i), true));
        const ro = new ResizeObserver(layout); ro.observe(cv);

        const at = (x: number, y: number) => { const b = cv.getBoundingClientRect(); return { x: (((x - b.left) / b.width) * 2 - 1) * wide, y: 1 - ((y - b.top) / b.height) * 2 }; };
        const near = (x: number, y: number) => { let best: Dot | null = null, d0 = 0.2; for (const p of [...pts.slice(2, -2), ...hangs]) { const d = Math.hypot(p.x - x, p.y - y) - ("o" in p ? 0.06 : 0); if (d < d0) { d0 = d; best = p; } } return best; };
        const down = (e: PointerEvent) => { Object.assign(mouse, at(e.clientX, e.clientY)); grab = near(mouse.x, mouse.y); if (grab) cv.setPointerCapture(e.pointerId); };
        const move = (e: PointerEvent) => {
          const old = { ...mouse }; Object.assign(mouse, at(e.clientX, e.clientY));
          if (!grab) for (const p of pts) if (Math.hypot(p.x - mouse.x, p.y - mouse.y) < 0.13) { p.px -= clamp(mouse.x - old.x, -0.1, 0.1) * 0.18; p.py -= clamp(mouse.y - old.y, -0.1, 0.1) * 0.18; }
        };
        const up = () => { grab = null; };
        // On touch, only a finger that lands on the chain stops the page from scrolling.
        const touch = (e: TouchEvent) => { const p = at(e.touches[0].clientX, e.touches[0].clientY); if (e.touches.length === 1 && near(p.x, p.y)) e.preventDefault(); };
        cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("touchstart", touch, { passive: false });

        const letters = [...word.current!.querySelectorAll<HTMLElement>("[data-l]")], weights = letters.map(() => 400);
        let lastY = window.scrollY;
        const stop = whileVisible(cv, (dt) => {
          time += dt; acc += dt;
          const dy = clamp((window.scrollY - lastY) / 1500, -0.02, 0.02); lastY = window.scrollY;
          if (!calm) { pts.slice(1, -1).forEach((p) => { p.py += dy * 0.3; }); pts[23].x += Math.sin(time * 1.1) * 0.00009; }
          while (acc > 1 / 90) { step(); acc -= 1 / 90; }
          links.forEach((o, i) => { const a = pts[i], b = pts[i + 1]; o.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0); o.scale.setScalar(seg); o.rotation.set(0, i % 2 ? 0.95 : -0.55, Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2); });
          hangs.forEach((c) => {
            const n = pts[c.i]; c.pop = lerp(c.pop, 1, 0.12); c.a = lerp(c.a, (c.x - c.px) * 9, 0.12);
            c.o.position.set(n.x, n.y, 0.35); c.o.scale.setScalar(scale * c.pop); c.o.rotation.set(0, (calm ? 0.3 : Math.sin(time * 0.9 + c.kind) * 0.35) + c.a * 2, Math.atan2(c.x - n.x, -(c.y - n.y)));
          });
          pull = lerp(pull, grab ? 1 : 0, 0.08);
          if (!calm) letters.forEach((l, i) => {
            const x = ((i + 0.5) / letters.length) * 2 - 1, gx = grab ? grab.x / wide : Math.sin(time * 0.6);
            weights[i] = lerp(weights[i], 360 + 540 * Math.exp(-(((x - gx) / 0.3) ** 2)) * lerp(0.35, 1, pull), 0.12);
            l.style.fontWeight = weights[i].toFixed(0); l.style.transform = `translateY(${grab ? Math.exp(-(((x - gx) / 0.35) ** 2)) * pull * 26 : 0}%)`;
          });
          r.render(s, cam);
        });
        clean = () => {
          stop(); ro.disconnect(); api.current = null;
          cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); cv.removeEventListener("touchstart", touch);
          free(s); s.environment?.dispose(); r.dispose();
        };
      }).catch(() => { cv.style.display = "none"; });
    }, { rootMargin: "600px" });
    io.observe(cv);
    return () => { dead = true; io.disconnect(); clean(); };
  }, []);

  if (!chain) return null;
  const total = chain.price + hung.reduce((n, k) => n + k.item.price, 0);
  const pick = (p: { sizes: string[] }) => ({ ...NO_OPTIONS, size: p.sizes.includes(length) ? length : (p.sizes[0] ?? "") });
  return (
    <section aria-labelledby="lab" className="relative h-[max(100svh,44rem)] overflow-hidden bg-radial-[at_50%_35%] from-[#a3123a] via-cherry to-wine text-petal">
      <h2 ref={word} id="lab" aria-label="Go on, pull it." className="display absolute inset-x-0 top-[40%] -translate-y-1/2 text-center text-[17.5vw] leading-none whitespace-nowrap select-none">{[..."Go on, pull it."].map((l, i) => <span key={i} data-l aria-hidden="true" className="inline-block whitespace-pre">{l}</span>)}</h2>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-3 pb-5 md:pb-9">
        <div ref={box} className="pointer-events-auto mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-[2rem] bg-petal p-3 text-wine md:flex-nowrap md:justify-between md:p-3.5">
          <div role="group" aria-label="Hang a pendant" className="flex w-full justify-between md:w-auto md:gap-1.5">
            {kinds.map((k) => { const sel = on.includes(k.i); return <button key={k.i} aria-pressed={sel} aria-label={`${k.item.name}, ${rs(k.item.price)}`} title={k.item.name} onClick={() => setOn((x) => (sel ? x.filter((y) => y !== k.i) : [...x, k.i]))} className={`relative size-15 rounded-full transition-all duration-400 ease-bounce hover:-translate-y-1.5 md:size-17 ${sel ? "bg-cherry" : "bg-white/65"}`}><Photo src={k.finish.photo} alt="" sizes="68px" pad="p-2.5" /></button>; })}
          </div>
          <label className="flex items-center gap-2 font-semibold">Length<select value={length} onChange={(e) => setLength(e.target.value)} className="h-12 rounded-full bg-white px-4">{chain.sizes.map((x) => <option key={x}>{x}</option>)}</select></label>
          <p aria-live="polite" className="text-2xl font-semibold whitespace-nowrap tabular-nums">{rs(total)}</p>
          <button onClick={() => add([{ p: chain.id, c: CHAIN.finish, o: pick(chain) }, ...hung.map((k) => ({ p: k.item.id, c: k.finish.id, o: pick(k.item) }))], box.current)} className="btn w-full bg-cherry text-milk hover:bg-wine md:w-auto">Add {hung.length ? `all ${hung.length + 1}` : "chain"} to bag</button>
        </div>
      </div>
    </section>
  );
}
