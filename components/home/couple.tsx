"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clamp, lerp, pinned, smooth, still, whileVisible } from "@/lib/motion";
import { rs } from "@/lib/format";
import { ENGRAVE_MAX, NO_OPTIONS } from "@/lib/types";
import { Rise } from "../fx/rise";
import { useShop } from "../store/shop-provider";

type Ink = (a: string, b: string) => void;

// Two engraved bands fly in from either side and lock together as you scroll. The names on them are live.
export function Couple({ slug = "orbit-pair", tall = true }: { slug?: string; tall?: boolean }) {
  const { catalog, add } = useShop();
  const item = catalog.find((p) => p.slug === slug && !p.locked) ?? catalog.find((p) => p.pair && p.engrave && !p.locked);
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ink = useRef<Ink>(() => {});
  const [names, setNames] = useState({ a: "Yours", b: "Truly" });
  const [sizes, setSizes] = useState({ a: "", b: "" });
  const [msg, setMsg] = useState("");
  useEffect(() => { ink.current(names.a, names.b); }, [names]);

  useEffect(() => {
    const cv = canvas.current!, el = wrap.current!, calm = still();
    let dead = false, clean = () => {};
    // The 3D library only loads when this section is close.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      Promise.all([import("@/lib/jewels"), document.fonts.ready]).then(([{ T, lightTent, metal, band, BAND, free }]) => {
        if (dead) return;
        const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
        r.setPixelRatio(Math.min(devicePixelRatio, 2));
        const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 40);
        s.environment = lightTent(r, "#f6eef2", "#a8929f");
        const family = getComputedStyle(el.querySelector(".display")!).fontFamily;
        const make = (m: InstanceType<typeof T.Material>, colour: string) => {
          const c = document.createElement("canvas"); c.width = 2048; c.height = 176;
          const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
          const words = new T.Mesh(new T.CylinderGeometry(BAND.r + 0.004, BAND.r + 0.004, BAND.half * 2, 160, 1, true), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
          const g = new T.Group(), tilt = new T.Group(); g.add(new T.Mesh(band(), m), words); tilt.add(g); s.add(tilt);
          const write = (text: string) => {
            const x = c.getContext("2d")!; x.clearRect(0, 0, 2048, 176);
            x.font = `italic 500 112px ${family}`; x.fillStyle = colour; x.textAlign = "center"; x.textBaseline = "middle";
            for (let i = 0; i < 3; i++) { x.fillText(text || "\u2665", 341 + i * 683, 90, 600); }
            tex.needsUpdate = true;
          };
          return { g, tilt, write, tex };
        };
        const A = make(metal.silver(), "#5a0a24"), B = make(metal.black(), "#ffc4dc");
        ink.current = (a, b) => { A.write(a); B.write(b); };
        const inputs = el.querySelectorAll<HTMLInputElement>("[data-ink]");
        ink.current(inputs[0].value, inputs[1].value);
        const size = () => { const w = cv.clientWidth, h = cv.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(5.7, 8.3 / (w / h)); cam.updateProjectionMatrix(); };
        const ro = new ResizeObserver(size); ro.observe(cv); size();
        let p = calm ? 1 : 0, T0 = 0, mx = 0, tx = 0;
        const move = (e: PointerEvent) => { tx = (e.clientX / window.innerWidth) * 2 - 1; };
        window.addEventListener("pointermove", move);
        const stop = whileVisible(cv, (dt) => {
          const rect = el.getBoundingClientRect();
          const goal = calm ? 1 : tall ? clamp(pinned(el) * 1.35 + clamp((window.innerHeight - rect.top) / window.innerHeight) * 0.35 - 0.2) : clamp((window.innerHeight - rect.top) / window.innerHeight);
          p = lerp(p, goal, 0.1); mx = lerp(mx, tx, 0.05); if (!calm) T0 += dt;
          const k = smooth(0, 1, p), out = 1 - k;
          A.tilt.position.set(-0.52 - out * 4.2, 0.12 + out * 1.1, out * 1.5); B.tilt.position.set(0.52 + out * 4.2, -0.12 - out * 1.1, out * -1.5);
          A.tilt.rotation.set(0.62 + out * 2.4, 0, -0.16 + out * 1.6 + Math.sin(T0 * 0.6) * 0.03); B.tilt.rotation.set(-0.92 - out * 2.4, 0, -0.16 - out * 1.6 + Math.sin(T0 * 0.6) * 0.03);
          A.g.rotation.y = 0.25 + T0 * 0.22 + mx * 0.7 + out * 5; B.g.rotation.y = -0.3 - T0 * 0.22 + mx * 0.7 - out * 5;
          r.render(s, cam);
        });
        clean = () => { stop(); ro.disconnect(); window.removeEventListener("pointermove", move); free(s); A.tex.dispose(); B.tex.dispose(); s.environment?.dispose(); r.dispose(); };
      }).catch(() => { cv.style.display = "none"; });
    }, { rootMargin: "600px" });
    io.observe(cv);
    return () => { dead = true; io.disconnect(); clean(); };
  }, [tall]);

  if (!item) return null;
  const finish = item.finishes.find((f) => f.id === "silver-black" && f.stock > 0) ?? item.finishes.find((f) => f.stock > 0);
  const clean = (v: string) => v.replace(/[^\p{L}\p{M}\p{N} .&+'♥-]/gu, "").slice(0, ENGRAVE_MAX);
  const buy = () => {
    if (!finish) return;
    if (!sizes.a || !sizes.b) return setMsg("Pick a size for each of you.");
    setMsg("");
    add([{ p: item.id, c: finish.id, o: { ...NO_OPTIONS, size: sizes.a, size2: sizes.b, text: names.a.trim(), text2: names.b.trim() } }], canvas.current);
  };
  return (
    <section ref={wrap} aria-labelledby="couple" className={`relative bg-blush ${tall ? "h-[210vh] motion-reduce:h-auto" : ""}`}>
      <div className={`flex flex-col overflow-hidden ${tall ? "sticky top-0 h-svh min-h-[40rem]" : "min-h-svh pt-38 md:pt-32"}`}>
        <Rise as={tall ? "h2" : "h1"} id="couple" text="Yours, truly." className={`relative px-4 text-center text-[18vw] md:text-[12vw] ${tall ? "pt-20 md:pt-16" : ""}`} />
        <canvas ref={canvas} aria-hidden="true" className="-mt-[7vh] min-h-0 w-full flex-1" />
        <div className="wrap relative pb-6 md:pb-10">
          <div className="mx-auto grid max-w-5xl gap-3 rounded-[2rem] bg-white p-4 shadow-[0_30px_70px_-40px_rgb(109_0_25/0.6)] md:grid-cols-[1fr_1fr_auto] md:items-end md:gap-5 md:p-6">
            {(["a", "b"] as const).map((k) => (
              <fieldset key={k} className="min-w-0">
                <legend className="mb-1.5 font-semibold">{k === "a" ? "You" : "Your person"}</legend>
                <div className="flex gap-2">
                  <input data-ink aria-label={k === "a" ? "Engraving on your ring" : "Engraving on their ring"} value={names[k]} maxLength={ENGRAVE_MAX} onChange={(e) => { const v = clean(e.target.value); setNames((n) => ({ ...n, [k]: v })); }} className="field min-w-0 flex-1" />
                  <select aria-label={k === "a" ? "Your size" : "Their size"} value={sizes[k]} onChange={(e) => { const v = e.target.value; setSizes((x) => ({ ...x, [k]: v })); }} className="field w-24 shrink-0 px-3"><option value="">Size</option>{item.sizes.map((x) => <option key={x}>{x}</option>)}</select>
                </div>
              </fieldset>
            ))}
            <button onClick={buy} disabled={!finish} className="btn bg-cherry text-milk hover:bg-wine">{finish ? `Add the pair, ${rs(item.price)}` : "Sold out"}</button>
            {msg ? <p role="alert" className="font-semibold md:col-span-3">{msg}</p> : null}
          </div>
          {tall ? <p className="mt-3 text-center"><Link href="/couples" className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">All couples sets <ArrowRight size={18} /></Link></p> : null}
        </div>
      </div>
    </section>
  );
}
