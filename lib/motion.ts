export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Runs `draw` every frame, but only while the element is on screen and the tab is visible.
export function whileVisible(el: Element, draw: (dt: number, now: number) => void) {
  let id = 0, last = 0, on = false;
  const loop = (now: number) => { id = requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, 0.05); last = now; if (!document.hidden) draw(dt, now); };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === on) return;
    on = e.isIntersecting;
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

// A drop of the product flies from where you tapped into the bag.
export function flyToBag(src: string, from: Element | null) {
  const bag = document.querySelector("[data-bag]");
  if (!from || !bag || still()) return Promise.resolve();
  const a = from.getBoundingClientRect(), b = bag.getBoundingClientRect();
  const size = Math.min(150, a.width);
  const d = document.createElement("div");
  d.setAttribute("aria-hidden", "true");
  d.style.cssText = `position:fixed;z-index:80;left:0;top:0;width:${size}px;height:${size}px;border-radius:50%;pointer-events:none;background:#ff9cc4 url("${encodeURI(src)}") center/82% no-repeat`;
  document.body.append(d);
  const x0 = a.left + a.width / 2 - size / 2, y0 = a.top + a.height / 2 - size / 2, x1 = b.left + b.width / 2 - size / 2, y1 = b.top + b.height / 2 - size / 2;
  const at = (x: number, y: number, s: string) => `translate(${x}px,${y}px) scale(${s})`;
  const run = d.animate([
    { transform: at(x0, y0, "0.4"), easing: "cubic-bezier(.2,1.4,.4,1)" },
    { transform: at(x0, y0 - 30, "1"), offset: 0.35, easing: "cubic-bezier(.5,0,.8,.4)" },
    { transform: at(lerp(x0, x1, 0.75), Math.min(y0, y1) + 20, ".5,.62"), offset: 0.8 },
    { transform: at(x1, y1, "0.08") },
  ], { duration: 780 });
  return run.finished.then(() => d.remove(), () => d.remove());
}
