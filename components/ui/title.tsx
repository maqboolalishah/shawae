// Every page and section heading, one size.
export function Title({ text, as: Tag = "h2", className = "", id }: { text: string; as?: "h1" | "h2" | "p"; className?: string; id?: string }) {
  return <Tag id={id} className={`display ${Tag === "h1" ? "text-5xl md:text-7xl" : "text-4xl md:text-6xl"} ${className}`}>{text}</Tag>;
}
