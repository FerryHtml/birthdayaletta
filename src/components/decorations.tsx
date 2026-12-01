import { useId } from "react";

export function Bow({ className = "" }: { className?: string }) {
  const ribbonId = useId();
  return <svg viewBox="0 0 180 130" fill="none" className={`bow ${className}`} aria-hidden="true">
    <defs><linearGradient id={ribbonId} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f5a2b5"/><stop offset=".5" stopColor="#e66a8e"/><stop offset="1" stopColor="#c95075"/></linearGradient></defs>
    <path d="M83 53C55 14 9 12 17 45c6 25 41 22 66 8Z" fill={`url(#${ribbonId})`} stroke="#bf5776"/>
    <path d="M96 53c28-39 74-41 66-8-6 25-41 22-66 8Z" fill={`url(#${ribbonId})`} stroke="#bf5776"/>
    <path d="M84 57c-5 30-11 49-33 66l-2-24-20 2c22-11 37-25 46-48Z" fill={`url(#${ribbonId})`}/>
    <path d="M96 57c5 30 11 49 33 66l2-24 20 2c-22-11-37-25-46-48Z" fill={`url(#${ribbonId})`}/>
    <path d="M79 52 35 35M101 52l44-17M79 66l-24 39M101 66l24 39" stroke="#fbcbd7" strokeWidth="2" opacity=".7"/>
    <path d="M80 45c6-3 14-3 20 0l-2 18c-6 3-11 3-17-1Z" fill="#e37897" stroke="#bf5776"/>
  </svg>;
}

export function Sparkle({ className = "" }: { className?: string }) {
  return <svg className={`sparkle ${className}`} viewBox="0 0 40 50" fill="currentColor" aria-hidden="true"><path d="M20 0c1 19 5 23 20 25-15 2-19 6-20 25C19 31 15 27 0 25 15 23 19 19 20 0Z"/></svg>;
}

export function Divider() {
  return <div className="pretty-divider" aria-hidden="true"><span/><span>♡</span><span/></div>;
}
