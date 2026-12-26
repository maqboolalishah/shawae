import Link from "next/link";
import { Rise } from "@/components/fx/rise";
import { Photo } from "@/components/ui/photo";

export default function NotFound() {
  return (
    <div className="overflow-x-clip bg-petal"><div className="wrap grid min-h-svh items-center gap-10 pt-40 pb-20 md:grid-cols-2">
      <div><Rise as="h1" text="Dropped down the sink." className="text-[16vw] md:text-[8vw]" /><p className="mt-6 mb-7 text-xl">That page isn&apos;t here. It may have sold out or moved.</p><Link href="/shop" className="btn bg-cherry text-milk">Shop everything</Link></div>
      <div className="spin-slow relative mx-auto aspect-square w-full max-w-lg"><Photo src="/pieces/drip-ring-gold-1.webp" alt="" sizes="(min-width: 768px) 40vw, 90vw" /></div>
    </div></div>
  );
}
