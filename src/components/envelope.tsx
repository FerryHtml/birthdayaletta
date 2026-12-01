"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, MailOpen } from "lucide-react";
import { Bow, Sparkle } from "./decorations";
import { Butterfly, FloralGarland } from "./florals";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";

export function Envelope({ guest, onOpen, onOpening }: { guest: string; onOpen: () => void; onOpening: () => void }) {
  const [opening, setOpening] = useState(false);
  const reduce = useReducedMotionPreference();
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, []);
  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(onOpen, reduce ? 100 : 1450);
    return () => clearTimeout(timer);
  }, [opening, reduce, onOpen]);
  function open() {
    if (opening) return;
    onOpening();
    setOpening(true);
  }
  return <motion.div className="cover gingham" exit={{ opacity: 0 }} transition={{ duration: .65 }}>
    <div className="cover-inner">
      <FloralGarland className="cover-garland"/><Butterfly className="cover-butterfly"/>
      <p className="eyebrow cover-kicker"><span/> A very special delivery <span/></p>
      <h1 className="cover-heading">Some moments<br/>are <span className="script">sweeter</span> with you.</h1>
      <div className="envelope-scene">
        <Sparkle className="cover-star star-one"/><Sparkle className="cover-star star-two"/>
        <motion.div className="envelope-body" animate={opening && !reduce ? { y: 55, rotate: -3 } : reduce ? {} : { y: [0, -6, 0], rotate: [-1, 1, -1] }} transition={opening ? { duration: .8, delay: .5 } : { duration: 5, repeat: Infinity, ease: "easeInOut" }}>
          <motion.div className="envelope-letter" animate={opening ? { y: -110, rotate: 3 } : {}} transition={{ delay: .35, duration: .8 }}>
            <span className="eyebrow">A sweet little invitation</span><span className="script">Aletta&apos;s Seventeen</span><Heart size={19}/>
          </motion.div>
          <div className="envelope-back"/>
          <motion.div className="envelope-flap" animate={opening ? { rotateX: 180, zIndex: 0 } : { rotateX: 0 }} transition={{ duration: .65 }}/>
          <div className="envelope-front"/>
          <div className="envelope-address"><span>Especially for</span><p>Dear, <strong className="guest-name">{guest}</strong></p><span className="tiny-heart">♡</span></div>
          <motion.button type="button" className="envelope-bow" style={{ x: "-50%" }} aria-label="Untie the Ribbon" onClick={open} disabled={opening} whileHover={reduce ? {} : { scale: 1.1, rotate: -7 }} whileTap={reduce ? {} : { scale: .9 }} animate={opening ? { opacity: 0, y: 15, rotate: 15, scale: 1.2 } : {}}><Bow/></motion.button>
        </motion.div>
        <span className="handwritten envelope-caption">tap the ribbon, unfold the magic</span>
      </div>
      <button type="button" className="button primary open-button" onClick={open} disabled={opening}><MailOpen size={18}/>{opening ? "Unwrapping the magic…" : "Open Invitation"}</button>
      <p className="cover-note">A celebration of seventeen sweet years.<br/>Made even sweeter by your presence.</p>
      <div className="cover-footer"><Heart size={13}/><span>DECEMBER 18, 2026</span><Heart size={13}/></div>
    </div>
  </motion.div>;
}
