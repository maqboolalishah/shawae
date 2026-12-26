"use client";

import { useState, useSyncExternalStore } from "react";
import { RING_MM } from "@/lib/rings";

const LONG = 85.6, SHORT = 53.98; // every bank card, in millimetres
const KEY = "shawae-px-per-mm";
const guess = () => (window.innerWidth < 768 ? 5.6 : 4); // phones pack more pixels into a millimetre
const nothing = () => () => {};

// Match a bank card once so the screen knows real millimetres, then lay a ring on it.
export function SizeFinder() {
  const saved = useSyncExternalStore(nothing, () => { try { return Number(localStorage.getItem(KEY)) || guess(); } catch { return guess(); } }, () => 4);
  const [mine, setScale] = useState(0);
  const scale = mine || saved; // screen pixels per millimetre
  const [step, setStep] = useState<1 | 2>(1);
  const [i, setI] = useState(2);
  const [size, mm] = RING_MM[i];
  const slider = "melt touch-none";
  return (
    <div className="overflow-hidden rounded-[2rem] bg-cherry p-5 text-petal md:p-10">
      {step === 1 ? (
        <>
          <h2 className="display text-4xl md:text-5xl">First, lay a bank card on the screen</h2>
          <p className="mt-3 max-w-xl text-lg text-milk">Any card works, face down is fine.<span className="md:hidden"> Stand it upright.</span> Slide until the pink shape is exactly as wide as the card.</p>
          <div aria-hidden="true" className="-mx-5 my-8 grid min-h-72 place-items-center overflow-hidden"><div className="hidden rounded-2xl bg-pop md:block" style={{ width: LONG * scale, height: SHORT * scale }} />{/* Phones are narrower than a card is long, so there it stands up. */}<div className="h-80 rounded-t-2xl bg-pop md:hidden" style={{ width: SHORT * scale }} /></div>
          <input type="range" min={2.6} max={7} step={0.01} value={scale} aria-label="Card width" onChange={(e) => setScale(Number(e.target.value))} className={slider} style={{ "--at": `${((scale - 2.6) / 4.4) * 100}%` } as React.CSSProperties} />
          <button className="btn mt-5 bg-petal text-wine" onClick={() => { try { localStorage.setItem(KEY, String(scale)); } catch {} setStep(2); }}>It matches</button>
        </>
      ) : (
        <>
          <h2 className="display text-4xl md:text-5xl">Now lay a ring that fits you on the circle</h2>
          <p className="mt-3 max-w-xl text-lg text-milk">Slide until the pink circle just fills the inside of your ring.</p>
          <div className="my-8 grid min-h-72 place-items-center gap-8 md:grid-cols-2">
            <div aria-hidden="true" className="rounded-full bg-pop transition-[width,height] duration-300 ease-bounce" style={{ width: mm * scale, height: mm * scale }} />
            <p aria-live="polite" className="text-center"><span className="display block text-9xl">{size}</span><span className="text-milk">Your size, {mm} mm across the inside</span></p>
          </div>
          <input type="range" min={0} max={RING_MM.length - 1} step={1} value={i} aria-label="Ring size" aria-valuetext={`Size ${size}`} onChange={(e) => setI(Number(e.target.value))} className={slider} style={{ "--at": `${(i / (RING_MM.length - 1)) * 100}%` } as React.CSSProperties} />
          <button className="mt-4 min-h-11 underline underline-offset-4" onClick={() => setStep(1)}>Match the card again</button>
        </>
      )}
    </div>
  );
}
