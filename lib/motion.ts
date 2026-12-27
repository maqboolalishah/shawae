export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// People who ask for less motion don't get the big scroll effects. Small movements still run.
export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Runs `draw` every frame, but only while the element is on screen and the tab is visible.
export function whileVisible(el: Element, draw: (dt: number, now: number) => void) {
  let id = 0, last = 0, on = false;
  const loop = (now: number) => { id = requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, 0.05); last = now; if (!document.hidden) draw(dt, now); };
  const io = new IntersectionObserver((seen) => {
    const now = seen.at(-1)!.isIntersecting; // a busy phone can report several at once: only the newest is true
    if (now === on) return;
    on = now;
    if (on) { last = performance.now(); id = requestAnimationFrame(loop); } else cancelAnimationFrame(id);
  }, { rootMargin: "80px" });
  io.observe(el);
  return () => { io.disconnect(); cancelAnimationFrame(id); };
}

// How far a tall section has been scrolled through while its sticky child is pinned, 0 to 1.
export function pinned(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
}
