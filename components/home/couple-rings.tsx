"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Metal } from "@/lib/jewels";
import { still } from "@/lib/motion";

type Pair<V> = readonly [V, V];
interface Scene { write(names: Pair<string>): void; melt(metals: Pair<Metal>, turn: boolean): void; push(by: number): void; settle(): void }
const THIRD = (Math.PI * 2) / 3; // each name runs three times round its band, so every third of a turn reads the same

// Two linked bands. A picture until someone reaches for them (`live`); only then does the 3D load, so scrolling past costs nothing.
export function CoupleRings({ names, metals, live, wake, preload }: { names: Pair<string>; metals: Pair<Metal>; live: boolean; wake: () => void; preload: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), grab = useRef<number | null>(null);
  const [drawn, setDrawn] = useState(false);
  const [a, b] = names, [ma, mb] = metals;
  const latest = useRef({ names, metals });
  useEffect(() => { latest.current.names = [a, b]; scene.current?.write([a, b]); }, [a, b]);
  useEffect(() => { latest.current.metals = [ma, mb]; scene.current?.melt([ma, mb], true); }, [ma, mb]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !live) return;
    let dead = false, clean = () => {};
    Promise.all([import("@/lib/jewels"), document.fonts.ready]).then(([{ T, lightTent, metal, band, BAND, free }]) => {
      if (dead) return;
      const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
      r.setPixelRatio(Math.min(devicePixelRatio, 2));
      const s = new T.Scene(), cam = new T.PerspectiveCamera(24.8, 1, 0.1, 40), shape = band();
      s.environment = lightTent(r, "#ffffff", "#c2c9cc");
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-playfair");
      const ring = (x: number, tilt: number, rest: number) => {
        const c = document.createElement("canvas"); c.width = 2048; c.height = 176;
        const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
        const body = new T.Mesh(shape, metal.silver());
        const words = new T.Mesh(new T.CylinderGeometry(BAND.r + 0.004, BAND.r + 0.004, BAND.half * 2, 128, 1, true), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
        const g = new T.Group(), hold = new T.Group(); g.add(body, words);
        hold.add(g); hold.position.set(x, x * -0.23, 0); hold.rotation.set(tilt, 0, -0.16); s.add(hold);
        let text = "", colour = "";
        const write = () => {
          const k = c.getContext("2d")!; k.clearRect(0, 0, 2048, 176);
          k.font = `italic 500 112px ${family}`; k.fillStyle = colour; k.textAlign = "center"; k.textBaseline = "middle";
          for (let i = 0; i < 3; i++) k.fillText(text || "\u2665", 341 + i * 683, 90, 450);
          tex.needsUpdate = true;
        };
        return {
          turn: (v: number) => { g.rotation.y = rest + v; },
          say(v: string) { text = v; write(); },
          wear(m: Metal) { body.material.dispose(); body.material = metal[m](); colour = m === "black" ? "#f6f7f7" : "#16181b"; write(); },
          end: () => tex.dispose(),
        };
      };
      const A = ring(-0.52, 0.62, 0.95), B = ring(0.52, -0.92, -0.95);
      let at = 0, to = 0, id = 0;
      const draw = () => { A.turn(at); B.turn(-at); r.render(s, cam); };
      // Frames run only while the rings are actually turning.
      const step = () => { at += (to - at) * 0.11; if (Math.abs(to - at) < 0.0008) { at = to; id = 0; } else id = requestAnimationFrame(step); draw(); };
      const go = () => { if (still()) { at = to; draw(); } else if (!id) id = requestAnimationFrame(step); };
      scene.current = {
        write([x, y]) { A.say(x); B.say(y); draw(); },
        melt([x, y], turn) { A.wear(x); B.wear(y); if (turn) { to = (Math.round(to / THIRD) + 1) * THIRD; go(); } draw(); },
        push(by) { to += by; go(); },
        settle() { to = Math.round(to / THIRD) * THIRD; go(); },
      };
      scene.current.melt(latest.current.metals, false);
      scene.current.write(latest.current.names);
      const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(5.4, 8.1 / cam.aspect); cam.updateProjectionMatrix(); draw(); };
      const ro = new ResizeObserver(size); ro.observe(cv); size();
      setDrawn(true);
      clean = () => { ro.disconnect(); cancelAnimationFrame(id); scene.current = null; free(s); A.end(); B.end(); s.environment?.dispose(); r.dispose(); };
    }).catch(() => {}); // the picture stays
    return () => { dead = true; clean(); };
  }, [live]);

  const drop = () => { if (grab.current !== null) { grab.current = null; scene.current?.settle(); } };
  return (
    <div aria-hidden="true" className="relative aspect-[3/2] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") wake(); }} onClick={wake}
      onPointerDown={(e) => { grab.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (grab.current === null) return; scene.current?.push((e.clientX - grab.current) * 0.009); grab.current = e.clientX; }}
      onPointerUp={drop} onPointerCancel={drop}>
      <Image src="/couple-rings.webp" alt="" fill preload={preload} draggable={false} sizes="(min-width: 1024px) 50vw, 100vw" className={drawn ? "invisible" : ""} />
      <canvas ref={canvas} className={`absolute inset-0 size-full ${drawn ? "" : "invisible"}`} />
    </div>
  );
}
