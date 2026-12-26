"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lerp, pinned, smooth, still, whileVisible } from "@/lib/motion";
import { CATEGORIES } from "@/lib/types";
import { FRAGMENT, VERTEX } from "./hero-shader";

const HREF: Record<string, string> = { couple: "/couples" };
const LABEL: Record<string, string> = { couple: "Couples" };

// One piece of liquid metal that pours itself into every category. Drag it, poke it, scroll to melt it.
export function LiquidHero() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [flat, setFlat] = useState(false); // no WebGL: show a picture instead
  const go = useRef<(i: number, byHand?: boolean) => void>((i) => setAt(i));
  const cat = CATEGORIES[at];

  useEffect(() => {
    const cv = canvas.current!, calm = still();
    const gl = cv.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
    const fail = () => { queueMicrotask(() => setFlat(true)); };
    if (!gl) return fail();
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return fail(); }
    gl.useProgram(prog);
    const u = Object.fromEntries(["R", "M", "T", "K", "S", "A", "B", "Q", "W", "G"].map((k) => [k, gl.getUniformLocation(prog, k)]));

    let quality = window.innerWidth < 700 ? 0.85 : 1, slow = 0;
    const size = () => { const d = Math.min(devicePixelRatio * 1.25, 2) * quality; cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; };
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    let from = 0, to = 0, t = 1, auto = 0, T = 1.2, grow = calm ? 1 : 0, melt = 0;
    const m = { x: 3, y: 2, tx: 3, ty: 2, s: 0, ts: 0 };
    let rx = 0, ry = 0, vx = 0, vy = 0, drag: [number, number] | null = null;
    go.current = (i, byHand = true) => {
      if (byHand) auto = -12;
      if (i !== to) { if (t >= 0.5) { from = to; t = 0; } to = i; if (calm) t = 1; }
      setAt(i);
    };

    const point = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect(), W = b.width, H = b.height, tall = W < H, k = Math.min(W, H * 1.15), z = tall ? 2.35 : 2.9;
      m.tx = (((e.clientX - b.left) * 2 - W) / k) * (6 / z);
      m.ty = ((H - (e.clientY - b.top) * 2) / k - (tall ? 0.3 : 0.1)) * (6 / z);
    };
    const move = (e: PointerEvent) => { point(e); m.ts = drag ? 1.35 : 1; if (drag) { vy += (e.clientX - drag[0]) * 0.0009; vx += (e.clientY - drag[1]) * 0.0009; drag = [e.clientX, e.clientY]; } };
    const down = (e: PointerEvent) => { drag = [e.clientX, e.clientY]; point(e); m.ts = 1.35; cv.setPointerCapture(e.pointerId); };
    const up = (e: PointerEvent) => { drag = null; m.ts = e.pointerType === "mouse" ? 1 : 0; };
    const leave = () => { m.ts = 0; };
    cv.addEventListener("pointermove", move); cv.addEventListener("pointerdown", down); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", leave);

    const stop = whileVisible(cv, (dt) => {
      if (dt > 0.03) { if (++slow > 24 && quality > 0.42) { quality *= 0.8; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
      melt = lerp(melt, pinned(wrap.current!), 0.14);
      if (!calm) {
        T += dt; auto += dt; grow = Math.min(1, grow + dt / 1.5);
        if (auto > 5 && melt < 0.05) { auto = 0; go.current((to + 1) % 4, false); }
      }
      t = Math.min(1, t + dt / 1.25);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      m.x = lerp(m.x, m.tx, 0.1); m.y = lerp(m.y, m.ty, 0.1); m.s = lerp(m.s, m.ts, 0.07);
      vx *= 0.94; vy *= 0.94; rx += vx; ry += vy;
      if (!drag) { const full = Math.PI * 2; rx = lerp(rx, Math.round(rx / full) * full, 0.02); ry = lerp(ry, Math.round(ry / full) * full, 0.02); }
      const a = rx - 0.28 + Math.sin(T * 0.5) * 0.14, b = ry + Math.sin(T * 0.37) * 0.42 + (t < 1 ? (1 - e) * Math.PI * 2 : 0);
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.M, m.x, m.y);
      gl.uniform1f(u.T, T); gl.uniform1f(u.K, e); gl.uniform1f(u.S, m.s); gl.uniform1f(u.W, calm ? 0 : melt); gl.uniform1f(u.G, 1 - (1 - grow) ** 3);
      gl.uniform1i(u.A, from); gl.uniform1i(u.B, to);
      gl.uniformMatrix3fv(u.Q, false, [cb, sa * sb, ca * sb, 0, ca, -sa, -sb, sa * cb, ca * cb]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!calm) title.current!.style.transform = `translateY(calc(-54% + ${melt * 24}vh)) scaleY(${1 + melt * 0.9})`;
      const fade = over.current!.style; fade.opacity = String(1 - smooth(0.12, 0.45, melt)); fade.visibility = melt > 0.44 ? "hidden" : "visible";
    });
    return () => {
      stop(); ro.disconnect();
      cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); cv.removeEventListener("pointerleave", leave);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <section ref={wrap} aria-label="Shawae" className="relative h-[165svh] bg-wine motion-reduce:h-svh">
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-hidden bg-radial-[90%_80%_at_50%_45%] from-[#8f0a2a] via-cherry via-55% to-wine text-petal">
        <h1 ref={title} aria-label="Shawae, unisex jewellery" className="display absolute inset-x-0 top-[39%] origin-top [transform:translateY(-54%)] pr-[0.06em] text-center text-[36vw] leading-[0.8] tracking-[-0.055em] select-none md:top-[47%] md:text-[35vw]">Shawae</h1>
        {flat ? <Image src="/pieces/drip-ring-silver-1.webp" alt="" width={900} height={900} priority className="absolute top-[42%] left-1/2 w-[min(80vw,60vh)] -translate-1/2" /> : null}
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
        <div ref={over}>
        <div className="pointer-events-none absolute inset-x-4 bottom-5 max-w-sm md:right-auto md:bottom-11 md:left-11 [&>*]:pointer-events-auto">
          <p key={cat.id} className="mb-4 text-lg text-milk md:text-xl">{cat.line}</p>
          <Link href={HREF[cat.id] ?? `/shop?type=${cat.id}`} className="btn w-full bg-petal text-wine hover:bg-milk md:w-auto">Shop {(LABEL[cat.id] ?? cat.name).toLowerCase()}</Link>
        </div>
        <div role="group" aria-label="Pour the metal into a shape" className="absolute inset-x-3 bottom-36 flex items-center justify-between md:inset-x-auto md:right-11 md:bottom-9 md:flex-col md:items-end">
          {CATEGORIES.map((c, i) => <button key={c.id} aria-pressed={i === at} onClick={() => go.current(i)} className={`display min-h-12 px-1 text-2xl leading-tight transition-all duration-500 ease-melt md:origin-right md:text-4xl ${i === at ? "scale-115 md:scale-130" : "opacity-75 hover:opacity-100"}`}>{LABEL[c.id] ?? c.name}</button>)}
        </div>
        </div>
      </div>
    </section>
  );
}
