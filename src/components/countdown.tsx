"use client";
import { useEffect, useState } from "react";
import { countdown, EVENT } from "@/lib/event";

export function Countdown() {
  const [time, setTime] = useState<number[] | null>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const tick = () => { setTime(countdown(Date.now())); setStarted(Date.now() >= new Date(EVENT.start).getTime()); };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return <div className="countdown-wrap">
    <p className="eyebrow">{started ? "The sweet day has arrived" : "Counting down to a little magic"}</p>
    <div className="countdown" role="timer" aria-label="Time until the celebration">
      {["Days", "Hours", "Minutes", "Seconds"].map((label, index) => <div className="countdown-cell" key={label}><span>{time ? String(time[index]).padStart(2, "0") : "––"}</span><small>{label}</small></div>)}
    </div>
  </div>;
}
