"use client";
import { motion } from "framer-motion";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";
import { Camera, Cake, Gamepad2, Heart, Mic2, Sparkles, Users } from "lucide-react";
import { Reveal } from "./reveal";

const moments = [
  { title: "Welcome & Opening", detail: "Settle in and let the celebration begin.", icon: Users },
  { title: "Alleta's Grand Entrance", detail: "A special entrance for the birthday girl.", icon: Sparkles },
  { title: "Words from the Heart", detail: "A little thank-you from Alleta and her parents.", icon: Mic2 },
  { title: "Candles, Wishes & Cake", detail: "A prayer, a birthday wish, and a sweet slice of cake.", icon: Cake },
  { title: "Love from Friends", detail: "Heartfelt words from the people who know her best.", icon: Heart },
  { title: "Games & Giggles", detail: "Guess the song, share a laugh, and join the fun.", icon: Gamepad2 },
  { title: "Photos & Farewells", detail: "Capture the memories, then enjoy a little time together.", icon: Camera },
];

export function RundownSection() {
  const reduce = useReducedMotionPreference();
  return (
    <Reveal className="rundown-section section-pad" id="rundown">
      <p className="eyebrow">A little peek at the evening</p>
      <h2>Sweet moments,<br/><span className="script">one by one.</span></h2>
      <p className="section-intro">A few hours of joy, a lifetime of memories.</p>
      <div className="rundown-card paper-card">
        <div className="rundown-card-header"><span>The evening at a glance</span><span>5:00–8:00 PM WIB</span></div>
        <motion.ol className="rundown-list" initial={reduce ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: .1 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: .08 } } }}>
          {moments.map(({ title, detail, icon: Icon }) => (
            <motion.li key={title} variants={{ hidden: { opacity: 0, x: -16 }, visible: { opacity: 1, x: 0, transition: { duration: .45 } } }}>
              <span className="rundown-icon" aria-hidden="true"><Icon size={19}/></span>
              <div><h3>{title}</h3><p>{detail}</p></div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </Reveal>
  );
}
