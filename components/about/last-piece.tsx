"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// The same photo with and without the jewellery. Drag the gold line to put it on.
export function LastPiece() {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(100); // how much of the picture is still bare
  const [held, setHeld] = useState(false);
  // The line slides to the middle by itself once, to show that it moves.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setAt((x) => (x === 100 ? 50 : x)); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} data-held={held || undefined} className="reveal arch-still relative aspect-square overflow-hidden bg-ink" style={{ "--bare": `${at}%` } as React.CSSProperties}>
      <Image src="/photos/about-with.webp" alt="A layered gold necklace and a small gold earring worn with a plain blue top" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      <Image src="/photos/about-without.webp" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="reveal-bare object-cover" />
      <span aria-hidden="true" className={`absolute bottom-5 left-5 rounded-full bg-night/80 px-4 py-1.5 font-semibold text-paper transition-opacity duration-300 ${at < 26 ? "opacity-0" : ""}`}>Dressed</span>
      <span aria-hidden="true" className={`foil absolute right-5 bottom-5 rounded-full px-4 py-1.5 font-semibold transition-opacity duration-300 ${at > 74 ? "opacity-0" : ""}`}>Complete</span>
      {/* The stone from the logo is the handle. */}
      <span aria-hidden="true" className="reveal-line absolute inset-y-0 w-0.5 -translate-x-1/2 bg-gold"><span className="foil absolute top-1/2 left-1/2 size-11 -translate-1/2 rotate-45 rounded-md shadow-[0_6px_20px_rgb(15_14_19/0.45)]" /></span>
      <input type="range" min={0} max={100} value={at} aria-label="Take the jewellery off or put it on" aria-valuetext={`Jewellery ${100 - at}% on`}
        onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onChange={(e) => setAt(Number(e.target.value))}
        className="peer absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-gold ring-inset peer-focus-visible:ring-4" />
    </div>
  );
}
