// Two ribbons of words crossing each other. The copy is doubled so the loop has no seam.
export function Ribbon({ words, className = "", back = false }: { words: string[]; className?: string; back?: boolean }) {
  const row = (hide: boolean) => <span aria-hidden={hide || undefined} className="flex shrink-0 items-center">{[...words, ...words].map((w, i) => <span key={i} aria-hidden={i >= words.length || undefined} className="flex items-center"><span className="display px-6 text-4xl leading-tight whitespace-nowrap md:px-9 md:text-6xl">{w}</span><svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 md:size-7" fill="currentColor"><path d="M12 0c.9 7.2 4.800 11.100 12 12-7.200.9-11.100 4.800-12 12-.9-7.200-4.800-11.100-12-12C7.200 11.100 11.100 7.200 12 0Z" /></svg></span>)}</span>;
  return <div className={`overflow-hidden ${className}`}><div className={`ribbon flex w-max py-3 ${back ? "ribbon-back" : ""}`}>{row(false)}{row(true)}</div></div>;
}
