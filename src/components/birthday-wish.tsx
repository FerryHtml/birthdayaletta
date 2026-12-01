"use client";
import { useState } from "react";
import { Heart, RotateCcw, Sparkles } from "lucide-react";
import { celebrate } from "@/lib/celebrate";
import { FloralGarland } from "./florals";
import { Reveal } from "./reveal";

export function BirthdayWish() {
  const [wished, setWished] = useState(false);
  return <Reveal id="little-wish" className="birthday-wish-section section-pad">
    <FloralGarland className="wish-garland"/>
    <p className="eyebrow">A tiny moment of magic</p><h2>Make a <span className="script">little wish.</span></h2>
    <p className="section-intro">Close your eyes. Think of something lovely.<br/>Then tap to blow out the candles.</p>
    <button type="button" className={`cake-interaction ${wished ? "candles-out" : ""}`} aria-label={wished ? "Light the Candles Again" : "Make a Birthday Wish"} aria-pressed={wished} onClick={event => { setWished(value => !value); if (!wished) celebrate(event.currentTarget); }}>
      <svg className="birthday-cake" viewBox="0 0 300 240" fill="none" aria-hidden="true">
        <ellipse cx="150" cy="218" rx="119" ry="13" fill="#c4ceae" opacity=".45"/>
        <ellipse cx="150" cy="208" rx="117" ry="16" fill="#f7edc8" stroke="#c0b37c"/>
        <path d="M60 119h180v76c0 27-180 27-180 0Z" fill="#eeb0c4" stroke="#c87c99" strokeWidth="1.5"/>
        <path d="M67 157c30 15 136 15 166 0M68 180c30 15 134 15 164 0" stroke="#e09ab2" strokeWidth="2"/>
        <path d="M60 119c0 17 14 16 16 3 0 29 20 32 23 2 0 22 20 25 22 1 2 33 22 33 25 1 2 23 22 23 23-1 2 30 22 30 24-1 0 20 21 20 22-1 3 16 25 12 25-4" fill="#fff7e3" stroke="#d2bc96" strokeWidth="1"/>
        <ellipse cx="150" cy="118" rx="90" ry="23" fill="#fffae9" stroke="#d2bc96" strokeWidth="1.4"/>
        <ellipse cx="150" cy="117" rx="73" ry="15" stroke="#e6d3b0" strokeDasharray="2 5"/>
        {[106, 150, 194].map((x, index) => <g key={x}>
          <rect x={x - 4} y={69 + index % 2 * -7} width="8" height={46 + index % 2 * 7} rx="2" fill={index % 2 ? "#c2cea9" : "#f5d589"} stroke={index % 2 ? "#91a073" : "#bba468"}/>
          {[82, 94, 106].map(y => <path key={y} d={`m${x - 3} ${y} 6-4`} stroke="#fff9eb" strokeWidth="2"/>)}
          <path d={`M${x} ${67 + index % 2 * -7}v-6`} stroke="#79574d" strokeWidth="1.4"/>
          <g className="candle-flame" style={{ animationDelay: `${index * -.3}s` }}><path d={`M${x} ${40 + index % 2 * -7}c-14 16-9 23 0 23 9 0 14-7 0-23Z`} fill="#efbb70"/><path d={`M${x} ${49 + index % 2 * -7}c-6 9-4 13 0 13s6-4 0-13Z`} fill="#fff6bd"/></g>
          <path className="candle-smoke" d={`M${x} ${59 + index % 2 * -7}c-15-12 15-19 0-33`} stroke="#a9b496" strokeWidth="2" strokeLinecap="round"/>
        </g>)}
        {[80, 108, 136, 164, 192, 220].map(x => <path key={x} d={`M${x} 195c-10-12-15-1 0 6 15-7 10-18 0-6Z`} fill="#fff5e3" stroke="#d994ad" strokeWidth=".5"/>)}
        <ellipse cx="150" cy="160" rx="28" ry="22" fill="#fff5e3" stroke="#d6bfa0"/>
        <text x="150" y="169" textAnchor="middle" fill="#ac5273" fontSize="30" fontFamily="var(--font-serif), serif">17</text>
        <path d="M48 172c-10-17-24-3-9 7-6 9 8 13 12 1 12 4 18-12 5-12Z" fill="#e7a9bf" stroke="#c783a0"/><circle cx="49" cy="175" r="4" fill="#f7e396"/>
        <path d="M250 173c10-17 24-3 9 7 6 9-8 13-12 1-12 4-18-12-5-12Z" fill="#e7a9bf" stroke="#c783a0"/><circle cx="249" cy="176" r="4" fill="#f7e396"/>
      </svg>
      <span className="button secondary cake-action">{wished ? <RotateCcw size={16}/> : <Sparkles size={16}/>} {wished ? "Light the Candles Again" : "Make a Birthday Wish"}</span>
    </button>
    <p className="little-wish-status" role="status">{wished ? <><Heart size={14}/>A little wish, a little magic. May it come true!</> : "Three little flames, a thousand lovely possibilities."}</p>
  </Reveal>;
}
