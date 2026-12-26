"use client";

import { useEffect, useRef } from "react";
import { about } from "@/content/pages";
import { clamp, lerp, pinned, smooth, still, whileVisible } from "@/lib/motion";

const Scene = ({ name, text, as: Tag }: { name: "dark" | "bright"; text: { title: string[]; lead: string }; as: "h1" | "p" }) => (
  <>
    <picture>
      <source media="(max-width: 767px)" srcSet={`/photos/mirror-${name}-phone.webp`} />
      {/* Plain img: already sized, with its own crop for phones. */}
      <img src={`/photos/mirror-${name}.webp`} alt={name === "dark" ? "A person in an embroidered kurta, looking away" : ""} fetchPriority="high" draggable={false} className="absolute inset-0 size-full object-cover object-[70%_20%]" />
    </picture>
    <span className="absolute inset-0 bg-linear-to-t from-night via-night/45 via-30% to-transparent to-60% md:bg-linear-to-tr md:via-night/35 md:via-35%" />
    <div className="absolute inset-x-0 bottom-0 px-4 pb-10 md:px-11 md:pb-14">
      <Tag className="display text-[19vw] leading-[0.9] md:text-[min(12.5vw,25svh)]">{text.title[0]}<br /><span className="italic text-glow">{text.title[1]}</span></Tag>
      <p className="mt-5 min-h-[3.7rem] max-w-sm text-lg leading-relaxed md:mt-7 md:min-h-0 md:max-w-none md:text-xl">{text.lead}</p>
    </div>
  </>
);

// The same photo twice: in shadow without jewellery, and in colour with it. The mirror shows the second one.
// It drifts by itself, follows a mouse or a sideways finger, and opens to the whole screen as you scroll.
export function Mirror() {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!, calm = still();
    let W = 0, H = 0, x = 0, y = 0, tx = 0, ty = 0, held = -1e9, t = 0;
    const rest = () => (W < 768 ? [0.44 * W, 0.34 * H, 0.36 * W] : [0.64 * W, 0.44 * H, Math.min(0.24 * W, 0.34 * H)]);
    const size = () => { W = el.clientWidth; H = el.clientHeight; if (!t) [x, y] = rest(); };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; held = performance.now(); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerdown", move);
    const stop = whileVisible(el, (dt, now) => {
      t += dt;
      const [rx, ry, rr] = rest(), p = calm ? 0 : smooth(0.06, 0.8, pinned(root.current!));
      if (now - held > 2600) { // nobody is steering: wander between the face, the earring and the words
        tx = calm ? rx : rx + Math.sin(t * 0.55) * W * (W < 768 ? 0.1 : 0.13); ty = calm ? ry : ry + Math.sin(t * 0.8) * H * 0.09;
      }
      const k = 1 - Math.exp(-dt * (now - held > 2600 ? 1.6 : 9));
      x = lerp(x, clamp(tx, 0, W), k); y = lerp(y, clamp(ty, 0, H), k);
      const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24;
      el.style.setProperty("--x", `${x.toFixed(1)}px`); el.style.setProperty("--y", `${y.toFixed(1)}px`); el.style.setProperty("--r", `${lerp(rr, far, p).toFixed(1)}px`);
    });
    return () => { stop(); ro.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", move); };
  }, []);
  return (
    <header ref={root} className="h-[210svh] bg-night text-paper motion-reduce:h-svh">
      <div ref={stage} className="mirror sticky top-0 h-svh min-h-[22rem] touch-pan-y overflow-hidden select-none">
        <Scene name="dark" text={about.dark} as="h1" />
        <div aria-hidden="true" className="mirror-glass absolute inset-0 bg-night"><Scene name="bright" text={about.bright} as="p" /></div>
        <span aria-hidden="true" className="mirror-rim pointer-events-none absolute" />
      </div>
    </header>
  );
}
