import { useId } from "react";

function Flower({ x, y, size = 1, yellow = false }: { x: number; y: number; size?: number; yellow?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <g className="flower-head">
      {[0, 72, 144, 216, 288].map(angle => <ellipse key={angle} cx="0" cy="-10" rx="7.5" ry="11" transform={`rotate(${angle})`} fill={yellow ? "#f3df9b" : "#efb1c5"} stroke={yellow ? "#bbaa6c" : "#cb809b"} strokeWidth=".8"/>)}
      {[0, 72, 144, 216, 288].map(angle => <path key={angle} d="M0-5v-10" transform={`rotate(${angle})`} stroke={yellow ? "#ddc782" : "#dc94ac"} strokeWidth=".7" fill="none"/>)}
      <circle r="5.5" fill="#fcf0bf" stroke="#bbaa6c" strokeWidth=".8"/>
      <circle cx="-1.5" cy="-1" r=".8" fill="#a29459"/><circle cx="2" cy="1" r=".8" fill="#a29459"/>
    </g>
  </g>;
}

export function FloralGarland({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return <svg className={`floral-garland ${className}`} viewBox="0 0 400 155" fill="none" aria-hidden="true">
    <defs><linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b9c7a0"/><stop offset="1" stopColor="#899b70"/></linearGradient></defs>
    <g className="garland-branch garland-left">
      <path d="M198 43C134 24 69 60 20 133M153 44C133 22 103 18 82 30M101 66C76 57 53 65 39 78" stroke="#9caa83" strokeWidth="1.7" strokeLinecap="round"/>
      {[[179, 42, -50], [155, 43, 130], [137, 44, -30], [113, 55, 135], [90, 65, -45], [70, 84, 130], [53, 101, -55], [38, 116, 120], [123, 24, -60], [98, 24, 110], [67, 66, -80], [43, 78, 100]].map(([x, y, angle], index) => <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}><path d="M0 0C-13-4-17-14-12-23C0-19 4-8 0 0Z" fill={`url(#${id}-leaf)`} stroke="#87976b" strokeWidth=".65"/><path d="M-1-2-11-20" stroke="#f4f5df" strokeWidth=".65"/></g>)}
      <Flower x={149} y={43} size={.72}/><Flower x={97} y={65} size={.85}/><Flower x={47} y={109} size={.68}/>
    </g>
    <g className="garland-branch garland-right">
      <path d="M201 43c64-19 129 17 178 90M247 44c20-22 50-26 71-14M299 66c25-9 48-1 62 12" stroke="#9caa83" strokeWidth="1.7" strokeLinecap="round"/>
      {[[221, 42, 45], [245, 43, -125], [263, 44, 35], [287, 55, -130], [310, 65, 50], [330, 84, -125], [347, 101, 55], [362, 116, -120], [277, 24, 60], [302, 24, -110], [333, 66, 80], [357, 78, -100]].map(([x, y, angle], index) => <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}><path d="M0 0C13-4 17-14 12-23C0-19-4-8 0 0Z" fill={`url(#${id}-leaf)`} stroke="#87976b" strokeWidth=".65"/><path d="m1-2 10-18" stroke="#f4f5df" strokeWidth=".65"/></g>)}
      <Flower x={251} y={43} size={.72}/><Flower x={303} y={65} size={.85}/><Flower x={353} y={109} size={.68}/>
    </g>
    <path d="M197 35c-23-26-57-18-43 1 8 11 27 9 43-1Zm7 0c23-26 57-18 43 1-8 11-27 9-43-1Z" fill="#f3c0d2" stroke="#ce87a3" strokeWidth="1.3"/>
    <path d="M195 39c-3 18-15 31-27 36l4-14-13-2c16-5 24-13 30-24m18 4c3 18 15 31 27 36l-4-14 13-2c-16-5-24-13-30-24" fill="#efafc6" stroke="#ce87a3"/>
    <rect x="195" y="28" width="12" height="15" rx="4" fill="#e7a3be" stroke="#ce87a3"/>
  </svg>;
}

export function FloralCorners({ className = "" }: { className?: string }) {
  return <svg className={`floral-corners ${className}`} viewBox="0 0 400 330" fill="none" aria-hidden="true">
    <g className="corner-sprig corner-left">
      <path d="M44 307c27-43 25-78 5-118M56 272c-22-16-31-32-32-54M61 244c21-17 26-34 23-51" stroke="#929f75" strokeWidth="2" strokeLinecap="round"/>
      {[[49, 293, -30], [60, 272, 40], [57, 247, -40], [53, 217, 20], [28, 239, -25], [78, 221, 50]].map(([x, y, angle], index) => <path key={index} d="M0 0c-23-3-28-18-23-28C-6-25 4-13 0 0Z" transform={`translate(${x} ${y}) rotate(${angle})`} fill={index % 2 ? "#a9b88f" : "#c0cba6"} stroke="#929f75" strokeWidth=".7"/>)}
      <Flower x={52} y={260} size={.9}/><Flower x={48} y={190} size={.65}/><Flower x={26} y={218} size={.6} yellow/>
    </g>
    <g className="corner-sprig corner-right">
      <path d="M355 305c-25-45-26-80-6-120M343 268c22-16 31-32 32-54M339 240c-21-17-26-34-23-51" stroke="#929f75" strokeWidth="2" strokeLinecap="round"/>
      {[[351, 291, 30], [340, 270, -40], [343, 244, 40], [347, 213, -20], [372, 235, 25], [322, 217, -50]].map(([x, y, angle], index) => <path key={index} d="M0 0c23-3 28-18 23-28C6-25-4-13 0 0Z" transform={`translate(${x} ${y}) rotate(${angle})`} fill={index % 2 ? "#a9b88f" : "#c0cba6"} stroke="#929f75" strokeWidth=".7"/>)}
      <Flower x={348} y={256} size={.9}/><Flower x={351} y={186} size={.65}/><Flower x={374} y={214} size={.6} yellow/>
    </g>
  </svg>;
}

export function Butterfly({ className = "" }: { className?: string }) {
  return <svg className={`butterfly ${className}`} viewBox="0 0 60 50" fill="none" aria-hidden="true"><g className="butterfly-wings"><path d="M29 27C4-13-7 13 21 30 0 21 6 48 29 32Z" fill="#efb3c9" stroke="#c6819d"/><path d="M31 27C56-13 67 13 39 30c21-9 15 18-8 2Z" fill="#f5d8a5" stroke="#baa66b"/></g><path d="M30 19v17m0-17-6-6m6 6 6-6" stroke="#89966f" strokeWidth="1.4" strokeLinecap="round"/></svg>;
}
