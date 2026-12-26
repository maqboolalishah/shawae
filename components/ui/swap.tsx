"use client";

import { useState } from "react";
import { Photo } from "./photo";

// Fades from one picture to the next.
export function Swap({ src, alt, sizes, pad, preload }: { src: string; alt: string; sizes: string; pad?: string; preload?: boolean }) {
  const [pics, setPics] = useState<{ now: string; old: string | null }>({ now: src, old: null });
  if (pics.now !== src) setPics({ now: src, old: pics.now });
  return (
    <>
      {pics.old ? <div key={`old ${pics.old}`} className="fade-out absolute inset-0"><Photo src={pics.old} alt="" sizes={sizes} pad={pad} /></div> : null}
      <div key={pics.now} className={`absolute inset-0 ${pics.old ? "fade-in" : ""}`}><Photo src={pics.now} alt={alt} sizes={sizes} pad={pad} preload={preload} /></div>
    </>
  );
}
