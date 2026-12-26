"use client";

import { motion, MotionConfig } from "motion/react";
import { Fragment, type ReactNode } from "react";

// A headline whose words pour up into place, each from behind its own edge.
export function Rise({ text, as = "h2", className = "", delay = 0, id }: { text: string; as?: "h1" | "h2" | "p"; className?: string; delay?: number; id?: string }) {
  const Tag = motion[as];
  return (
    <MotionConfig reducedMotion="user">
      <Tag id={id} aria-label={text} className={`display ${className}`} initial="down" whileInView="up" viewport={{ once: true, margin: "0px 0px -12% 0px" }} transition={{ staggerChildren: 0.07, delayChildren: delay }}>
        {text.split(" ").map((w, i) => (
          <Fragment key={i}><span aria-hidden="true" className="-mx-[0.12em] -mt-[0.2em] -mb-[0.28em] inline-block overflow-clip px-[0.12em] pt-[0.2em] pb-[0.28em]">
            <motion.span className="inline-block origin-bottom-left" variants={{ down: { y: "115%", rotate: 9, skewX: -14 }, up: { y: 0, rotate: 0, skewX: 0, transition: { type: "spring", stiffness: 95, damping: 15 } } }}>{w}</motion.span>
          </span>{" "}</Fragment>
        ))}
      </Tag>
    </MotionConfig>
  );
}
export function Float({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <MotionConfig reducedMotion="user"><motion.div className={className} initial={{ y: 60, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ type: "spring", stiffness: 80, damping: 17, delay }}>{children}</motion.div></MotionConfig>;
}
