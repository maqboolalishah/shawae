// The national flag, 3:2, drawn to its official construction: white quarter at the hoist, crescent and star on the diagonal.
export function Flag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 200" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path fill="#fff" d="M0 0h300v200H0z" /><path fill="#01411c" d="M75 0h225v200H75z" />
      <circle cx="187.5" cy="100" r="60" fill="#fff" /><circle cx="202.8" cy="86.4" r="55" fill="#01411c" />
      <path fill="#fff" d={STAR} />
    </svg>
  );
}

// Five points round (217.4, 73.4), the first one aimed at the top corner of the fly.
const STAR = `M${Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 20 * 0.382 : 20, a = -0.7266 + (i * Math.PI) / 5;
  return `${(217.4 + r * Math.cos(a)).toFixed(2)} ${(73.4 + r * Math.sin(a)).toFixed(2)}`;
}).join("L")}Z`;
