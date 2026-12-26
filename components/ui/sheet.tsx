"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

export function Sheet({ open, onClose, side = "right", title, children, className = "bg-milk text-cherry" }: { open: boolean; onClose: () => void; side?: "right" | "left" | "top"; title: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-label={title} data-side={side} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} className={`sheet ${className}`}>
      <div className="flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between px-5 md:h-20 md:px-8">
          <h2 className="display text-4xl">{title}</h2>
          <button aria-label="Close" onClick={onClose} className="-mr-2 grid size-11 place-items-center"><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
