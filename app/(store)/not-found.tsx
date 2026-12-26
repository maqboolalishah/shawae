import Link from "next/link";
import { Title } from "@/components/ui/title";
import { Photo } from "@/components/ui/photo";

export default function NotFound() {
  return (
    <div className="bg-fog"><div className="wrap grid min-h-svh items-center gap-10 pt-40 pb-20 md:grid-cols-2">
      <div><Title as="h1" text="This page is missing" className="" /><p className="mt-6 mb-7 text-xl">That page isn&apos;t here. It may have sold out or moved.</p><Link href="/shop" className="btn foil">Shop everything</Link></div>
      <div className="arch relative mx-auto aspect-4/5 w-full max-w-sm overflow-hidden"><Photo src="/photos/full-circle-2.webp" alt="" sizes="(min-width: 768px) 40vw, 90vw" /></div>
    </div></div>
  );
}
