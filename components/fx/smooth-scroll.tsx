"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { still } from "@/lib/motion";

let lenis: Lenis | null = null;
export const scrollToY = (target: string | number, now = false) => {
  if (lenis) lenis.scrollTo(target, { immediate: now });
  else if (typeof target === "number") window.scrollTo(0, target);
  else document.querySelector(target)?.scrollIntoView();
};

export function SmoothScroll() {
  const path = usePathname();
  useEffect(() => {
    if (still()) return;
    const l = (lenis = new Lenis({ lerp: 0.12, autoRaf: true, prevent: (n) => n.closest("dialog") !== null }));
    // An open panel holds the page still.
    const mo = new MutationObserver(() => (document.querySelector("dialog[open]") ? l.stop() : l.start()));
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    return () => { mo.disconnect(); l.destroy(); lenis = null; };
  }, []);
  useEffect(() => { lenis?.resize(); }, [path]);
  return null;
}
