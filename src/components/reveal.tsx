"use client";
import { motion } from "framer-motion";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";
import type { ReactNode } from "react";

export function Reveal({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  const reduce = useReducedMotionPreference();
  return <motion.section id={id} className={className} initial={reduce ? false : { opacity: 0, y: 36, scale: .97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: .8, ease: [.2, .75, .25, 1] }}>{children}</motion.section>;
}
