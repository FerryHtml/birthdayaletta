"use client";
import { useRef, useState, type PointerEvent } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Heart, RotateCcw } from "lucide-react";
import { celebrate } from "@/lib/celebrate";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";
import { Butterfly, FloralCorners } from "./florals";
import { Sparkle } from "./decorations";

export function BirthdayKeepsake({ guest }: { guest: string }) {
  const [flipped, setFlipped] = useState(false);
  const reduce = useReducedMotionPreference();
  const scene = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [12, -12]);
  const tiltX = useSpring(0, { stiffness: 180, damping: 22 });
  const tiltY = useSpring(0, { stiffness: 180, damping: 22 });
  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    tiltY.set((event.clientX - bounds.left - bounds.width / 2) / 22);
    tiltX.set(-(event.clientY - bounds.top - bounds.height / 2) / 22);
  }
  return <div className="keepsake-scene" ref={scene}>
    <FloralCorners/><Butterfly className="keepsake-butterfly"/>
    <motion.div style={{ y: reduce ? 0 : drift, rotateX: tiltX, rotateY: tiltY }} className="keepsake-tilt">
      <button type="button" className={`keepsake-button ${flipped ? "is-flipped" : ""}`} aria-label="Turn over the birthday keepsake" aria-pressed={flipped} onPointerMove={tilt} onPointerLeave={() => { tiltX.set(0); tiltY.set(0); }} onClick={event => { setFlipped(value => !value); if (!flipped) celebrate(event.currentTarget); }}>
        <motion.span className="keepsake-flipper" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: reduce ? 0 : .75, type: "spring", bounce: .16 }}>
          <span className="keepsake-face keepsake-front" aria-hidden={flipped}>
            <span className="keepsake-inset stripes"><Sparkle className="keepsake-star one"/><Sparkle className="keepsake-star two"/><span className="seventeen">17</span><span className="portrait-script script">oh, how sweet</span><span className="portrait-hearts">♡ &nbsp; ♡ &nbsp; ♡</span></span>
            <span className="portrait-sticker">a new chapter<br/>of little wonders</span>
          </span>
          <span className="keepsake-face keepsake-back" aria-hidden={!flipped}><Heart size={20}/><span className="keepsake-dear">Dear, <span className="guest-name">{guest}</span></span><span className="script">A little note for you</span><span className="keepsake-note">Seventeen is sweeter with lovely people like you. Let&apos;s make a memory together.</span><span className="keepsake-signature script">With love, Aletta</span></span>
        </motion.span>
      </button>
    </motion.div>
    <span className="keepsake-hint"><RotateCcw size={12}/>{flipped ? "A little love, just for you" : "Tap the card for a little note"}</span>
  </div>;
}
