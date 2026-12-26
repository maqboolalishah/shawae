"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { pour } from "@/lib/liquid";
import { clamp, still } from "@/lib/motion";

export const LEAVE = "shawae:leave";

// Between pages, the old one is poured over and the new one drips clear.
export function Curtain() {
  const router = useRouter();
  const path = usePathname();
  const svg = useRef<SVGSVGElement>(null);
  const covered = useRef(false);
  const run = useRef(0);

  const play = useRef((cover: boolean, done?: () => void) => {
    cancelAnimationFrame(run.current);
    const [pink, red] = svg.current!.querySelectorAll("path");
    const ms = cover ? 560 : 720, t0 = performance.now();
    svg.current!.style.visibility = "visible";
    const step = (now: number) => {
      const p = clamp((now - t0) / ms), early = clamp(p * 1.25), late = clamp(p * 1.25 - 0.25);
      pink.setAttribute("d", cover ? pour(0, early) : pour(late, 1));
      red.setAttribute("d", cover ? pour(0, late) : pour(early, 1));
      if (p < 1) run.current = requestAnimationFrame(step);
      else { if (!cover) svg.current!.style.visibility = "hidden"; done?.(); }
    };
    run.current = requestAnimationFrame(step);
  });

  useEffect(() => {
    let rescue = 0;
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download") || still()) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || to.pathname === location.pathname || to.pathname.startsWith("/admin")) return;
      e.preventDefault(); e.stopPropagation();
      if (covered.current) return;
      covered.current = true;
      window.dispatchEvent(new Event(LEAVE));
      play.current(true, () => router.push(to.pathname + to.search + to.hash));
      rescue = window.setTimeout(() => { if (covered.current) { covered.current = false; play.current(false); } }, 8000);
    };
    window.addEventListener("click", click, true);
    return () => { window.removeEventListener("click", click, true); clearTimeout(rescue); };
  }, [router]);

  useEffect(() => {
    if (!covered.current) return;
    const t = setTimeout(() => { covered.current = false; play.current(false); }, 90);
    return () => clearTimeout(t);
  }, [path]);

  return (
    <svg ref={svg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none fixed inset-0 z-70 h-full w-full" style={{ visibility: "hidden" }}>
      <path fill="#ff5fa8" /><path fill="#4a0011" />
    </svg>
  );
}
