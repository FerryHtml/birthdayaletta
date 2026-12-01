"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ChevronDown, Heart, Send, Users } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { rsvpStore, RSVP_CHANGED, type Rsvp } from "@/lib/rsvp-store";
import { Reveal } from "./reveal";
import { Bow } from "./decorations";
import { celebrate } from "@/lib/celebrate";

export function RsvpSection({ guest }: { guest: string }) {
  const [name, setName] = useState(guest === "Special Guest" ? "" : guest);
  const [attendance, setAttendance] = useState<"accepts" | "declines">("accepts");
  const [guests, setGuests] = useState("1");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wishes, setWishes] = useState<Rsvp[]>([]);
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => { setName(guest === "Special Guest" ? "" : guest); }, [guest]);
  useEffect(() => {
    setWishes(rsvpStore.list());
    const update = (event: Event) => {
      const record = (event as CustomEvent<Rsvp>).detail;
      if (record) setWishes(rows => [record, ...rows.filter(row => row.id !== record.id)].slice(0, 200));
    };
    const sync = () => setWishes(rsvpStore.list());
    window.addEventListener(RSVP_CHANGED, update);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(RSVP_CHANGED, update); window.removeEventListener("storage", sync); };
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || submitted) return;
    if (!name.trim()) { setStatus("Please enter your name before sending your RSVP."); return; }
    setBusy(true);
    const { persisted } = rsvpStore.save({ name: name.trim(), attendance, guests: attendance === "accepts" ? Number(guests) : 0, message: message.trim() });
    setSubmitted(true);
    celebrate();
    setStatus(persisted ? "Your RSVP has been saved on this device. Thank you for being part of the story!" : "Thank you! Your RSVP is shown for this visit. Browser storage is unavailable, so it will disappear when you leave.");
    setBusy(false);
    requestAnimationFrame(() => statusRef.current?.focus());
  }
  const visibleWishes = wishes.filter(wish => wish.message);
  return <>
    <Reveal id="rsvp" className="rsvp-section section-pad">
      <p className="eyebrow">Save a little space for me</p><h2>Will you <span className="script">be there?</span></h2>
      <p className="section-intro">It wouldn&apos;t be the same without you.<br/>Leave your RSVP and a little birthday love.</p>
      <form className="rsvp-form paper-card" onSubmit={submit}>
        <div className="form-heading"><Heart size={18}/><span>A note to Aletta</span></div>
        <label htmlFor="guest-name">Your name</label>
        <input id="guest-name" name="name" autoComplete="name" placeholder="Your lovely name" value={name} onChange={e => { setName(e.target.value); setSubmitted(false); }} maxLength={100} required disabled={submitted}/>
        <fieldset disabled={submitted}><legend>Will you be joining us?</legend><div className="attendance-options">
          <label className={attendance === "accepts" ? "selected" : ""}><input type="radio" name="attendance" value="accepts" checked={attendance === "accepts"} onChange={() => setAttendance("accepts")}/><Heart size={16}/><span>Joyfully Accepts</span></label>
          <label className={attendance === "declines" ? "selected" : ""}><input type="radio" name="attendance" value="declines" checked={attendance === "declines"} onChange={() => setAttendance("declines")}/><span className="radio-circle"/><span>Regretfully Declines</span></label>
        </div></fieldset>
        {attendance === "accepts" && <><label htmlFor="guest-count">Number of guests <span className="label-hint">including you</span></label><div className="select-wrap"><Users size={17}/><select id="guest-count" value={guests} onChange={e => setGuests(e.target.value)} disabled={submitted}>{Array.from({ length: 10 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} {i === 0 ? "guest — just me!" : "guests"}</option>)}</select><ChevronDown size={16}/></div></>}
        <label htmlFor="birthday-wish">A birthday wish <span className="label-hint">optional</span></label>
        <textarea id="birthday-wish" name="wish" rows={4} value={message} onChange={e => setMessage(e.target.value)} placeholder="A little wish, a favorite memory, or just some love…" maxLength={600} disabled={submitted}/>
        <span className="character-count">{message.length}/600</span>
        <button className="button primary w-full" type="submit" disabled={busy || submitted}>{submitted ? <Check size={17}/> : <Send size={17}/>} {submitted ? "RSVP Saved" : "Send My RSVP"}</button>
        <p ref={statusRef} tabIndex={-1} className="form-status" role="status">{status || "Your response is saved on this browser and device."}</p>
        {submitted && <button className="text-button" type="button" onClick={() => { setSubmitted(false); setStatus(""); }}>Send another response</button>}
      </form>
    </Reveal>
    <Reveal className="wishes-section section-pad" id="wishes"><Bow className="wishes-bow"/><p className="eyebrow">Little notes, lots of love</p><h2>The <span className="script">wish wall</span></h2><p className="section-intro">Sweet words to keep, long after the candles.</p>
      <div className="wish-wall"><AnimatePresence initial={false}>{visibleWishes.map((wish, index) => <motion.article key={wish.id} className={`wish-note note-${index % 4}`} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} layout>
        <div className="note-tape"/><Heart size={17}/><p>{wish.message}</p><footer><span className="guest-name">{wish.name}</span><time dateTime={wish.createdAt}>{new Date(wish.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time></footer>
      </motion.article>)}</AnimatePresence>
      {visibleWishes.length === 0 && <div className="wish-note empty-wish"><div className="note-tape"/><Heart size={25}/><p>The first little note<br/>could be yours.</p><a href="#rsvp">Leave some birthday love</a></div>}</div>
    </Reveal>
  </>;
}
