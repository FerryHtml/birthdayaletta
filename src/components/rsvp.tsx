"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Heart, Send } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { rsvpStore, type Rsvp } from "@/lib/rsvp-store";
import { Reveal } from "./reveal";
import { Bow } from "./decorations";
import { celebrate } from "@/lib/celebrate";

export function RsvpSection({ guest }: { guest: string }) {
  const [name, setName] = useState(guest === "Special Guest" ? "" : guest);
  const [attendance, setAttendance] = useState<"accepts" | "declines">("accepts");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wishes, setWishes] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const mutationVersion = useRef(0);

  useEffect(() => { setName(guest === "Special Guest" ? "" : guest); }, [guest]);
  useEffect(() => {
    const controller = new AbortController();
    let fetching = false;
    async function refresh() {
      if (fetching || document.visibilityState === "hidden") return;
      fetching = true;
      const version = mutationVersion.current;
      try {
        const records = await rsvpStore.list(controller.signal);
        if (!controller.signal.aborted && version === mutationVersion.current) {
          setWishes(records);
          setLoadError("");
        }
      } catch {
        if (!controller.signal.aborted) setLoadError("Responses could not be loaded. Please try again shortly.");
      } finally {
        fetching = false;
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    const sync = () => { void refresh(); };
    sync();
    const interval = window.setInterval(sync, 30000);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [refreshKey]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || submitted) return;
    if (!name.trim()) { setStatus("Please enter your name before sending your RSVP."); return; }
    setBusy(true);
    setStatus("");
    try {
      const record = await rsvpStore.save({ name: name.trim(), attendance, message: message.trim() });
      mutationVersion.current += 1;
      setWishes(rows => [record, ...rows.filter(row => row.id !== record.id)]);
      setSubmitted(true);
      celebrate();
      setStatus("Your RSVP has been sent. Thank you for being part of the story!");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Your RSVP could not be sent. Please try again shortly.");
    } finally {
      setBusy(false);
      requestAnimationFrame(() => statusRef.current?.focus());
    }
  }
  const attending = wishes.filter(wish => wish.attendance === "accepts").length;
  const declining = wishes.length - attending;
  return <>
    <Reveal id="rsvp" className="rsvp-section section-pad">
      <p className="eyebrow">Save a little space for me</p><h2>Will you <span className="script">be there?</span></h2>
      <p className="section-intro">It wouldn&apos;t be the same without you.<br/>Leave your RSVP and a little birthday love.</p>
      <form className="rsvp-form paper-card" onSubmit={submit}>
        <div className="form-heading"><Heart size={18}/><span>A note to Alleta</span></div>
        <label htmlFor="guest-name">Your name</label>
        <input id="guest-name" name="name" autoComplete="name" placeholder="Your lovely name" value={name} onChange={e => { setName(e.target.value); setSubmitted(false); }} maxLength={100} required disabled={busy || submitted}/>
        <fieldset disabled={busy || submitted}><legend>Will you be joining us?</legend><div className="attendance-options">
          <label className={attendance === "accepts" ? "selected" : ""}><input type="radio" name="attendance" value="accepts" checked={attendance === "accepts"} onChange={() => setAttendance("accepts")}/><Heart size={16}/><span>Joyfully Accepts</span></label>
          <label className={attendance === "declines" ? "selected" : ""}><input type="radio" name="attendance" value="declines" checked={attendance === "declines"} onChange={() => setAttendance("declines")}/><span className="radio-circle"/><span>Regretfully Declines</span></label>
        </div></fieldset>
        <label htmlFor="birthday-wish">A birthday wish <span className="label-hint">optional</span></label>
        <textarea id="birthday-wish" name="wish" rows={4} value={message} onChange={e => setMessage(e.target.value)} placeholder="A little wish, a favorite memory, or just some love…" maxLength={600} disabled={busy || submitted}/>
        <span className="character-count">{message.length}/600</span>
        <button className="button primary w-full" type="submit" disabled={busy || submitted}>{submitted ? <Check size={17}/> : <Send size={17}/>} {submitted ? "RSVP Saved" : busy ? "Sending…" : "Send My RSVP"}</button>
        <p ref={statusRef} tabIndex={-1} className="form-status" role="status">{status || "Please let us know if you can join us."}</p>
        {submitted && <button className="text-button" type="button" onClick={() => { setSubmitted(false); setStatus(""); }}>Edit my response</button>}
      </form>
    </Reveal>
    <Reveal className="wishes-section section-pad" id="wishes"><Bow className="wishes-bow"/><p className="eyebrow">Little notes, lots of love</p><h2>The <span className="script">wish wall</span></h2><p className="section-intro">Who&apos;s joining, and sweet words to keep.</p>
      {!loading && !loadError && wishes.length > 0 && <div className="rsvp-totals"><span><strong>{attending}</strong> attending</span><span><strong>{declining}</strong> unable to attend</span></div>}
      {loading && <p className="wish-status" role="status">Gathering your lovely responses…</p>}
      {loadError && <div className="wish-status" role="status"><p>{loadError}</p><button className="text-button" type="button" onClick={() => setRefreshKey(key => key + 1)}>Try again</button></div>}
      <div className="wish-wall"><AnimatePresence initial={false}>{wishes.map((wish, index) => <motion.article key={wish.id} className={`wish-note note-${index % 4}`} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} layout>
        <div className="note-tape"/><div className="wish-heading"><Heart size={17}/><span className={`wish-attendance ${wish.attendance}`}>{wish.attendance === "accepts" ? "Attending" : "Unable to attend"}</span></div>{wish.message && <p>{wish.message}</p>}<footer><span className="guest-name">{wish.name}</span><time dateTime={wish.updatedAt}>{new Date(wish.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time></footer>
      </motion.article>)}</AnimatePresence>
      {!loading && !loadError && wishes.length === 0 && <div className="wish-note empty-wish"><div className="note-tape"/><Heart size={25}/><p>The first little note<br/>could be yours.</p><a href="#rsvp">Leave some birthday love</a></div>}</div>
    </Reveal>
  </>;
}
