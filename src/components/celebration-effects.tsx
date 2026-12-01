"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { CELEBRATE_EVENT } from "@/lib/celebrate";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";

type Burst = { id: number; x: number; y: number };
const shades = ["#e06a8e", "#f7e396", "#a9b88f", "#efb3c9", "#bbaa6c"];

export function CelebrationEffects() {
  const reduce = useReducedMotionPreference();
  const { scrollYProgress } = useScroll();
  const [bursts, setBursts] = useState<Burst[]>([]);
  const layer = useRef<HTMLDivElement>(null);
  const sequence = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    setBursts([]);
    const activeTimers = timers.current;
    function burst(event: Event) {
      if (reduce) return;
      const point = (event as CustomEvent<{ x: number; y: number } | undefined>).detail;
      const bounds = layer.current?.getBoundingClientRect();
      if (!bounds) return;
      const id = ++sequence.current;
      const x = point ? Math.min(bounds.width - 20, Math.max(20, point.x - bounds.left)) : bounds.width / 2;
      const y = point ? Math.min(innerHeight - 150, Math.max(100, point.y)) : Math.min(300, innerHeight * .35);
      setBursts(rows => [...rows.slice(-2), { id, x, y }]);
      const timer = setTimeout(() => { setBursts(rows => rows.filter(row => row.id !== id)); activeTimers.delete(timer); }, 2100);
      activeTimers.add(timer);
    }
    window.addEventListener(CELEBRATE_EVENT, burst);
    return () => { window.removeEventListener(CELEBRATE_EVENT, burst); activeTimers.forEach(clearTimeout); activeTimers.clear(); };
  }, [reduce]);

  return <>
    <motion.div className="reading-ribbon" style={{ scaleX: scrollYProgress }} aria-hidden="true"/>
    {!reduce && <div className="petal-layer" aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <span className={`falling-petal petal-${index % 3}`} key={index} style={{ left: `${7 + index * 10}%`, animationDuration: `${14 + index % 4 * 3}s`, animationDelay: `${-index * 2.7}s` }}/>)}</div>}
    <div ref={layer} className="confetti-layer" aria-hidden="true"><AnimatePresence>{!reduce && bursts.map(burst => <div className="confetti-burst" key={burst.id} style={{ left: burst.x, top: burst.y }}>{Array.from({ length: 26 }, (_, index) => {
      const angle = index / 26 * Math.PI * 2;
      const distance = 65 + (index % 5) * 24;
      return <motion.span key={index} className={`confetti-piece ${index % 4 === 0 ? "confetti-heart" : ""}`} style={{ backgroundColor: shades[index % shades.length] }} initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: .4 }} animate={{ x: Math.cos(angle) * distance, y: [0, Math.sin(angle) * distance - 60, 180 + index % 3 * 30], opacity: [1, 1, 0], rotate: (index % 2 ? 1 : -1) * (170 + index * 13), scale: [0.4, 1, .7] }} transition={{ duration: 1.6 + index % 3 * .12, ease: "easeOut" }}/>;
    })}</div>)}</AnimatePresence></div>
  </>;
}
