"use client";

export default function StoreError({ reset }: { reset: () => void }) {
  return <div className="wrap min-h-[80svh] pt-40 pb-20"><h1 className="display text-[15vw] md:text-[8vw]">A link snapped.</h1><p className="mt-5 mb-7 text-xl">This page didn&apos;t load. Your bag is safe.</p><button onClick={reset} className="btn bg-petal">Try again</button></div>;
}
