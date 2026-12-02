"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronDown, Clock3, Download, Heart, Mail, MapPin, Music2, Navigation, PartyPopper, Shirt, Sparkles, Volume2, VolumeX } from "lucide-react";
import { EVENT, calendarUrl, normalizeGuest } from "@/lib/event";
import { Envelope } from "./envelope";
import { Bow, Divider, Sparkle } from "./decorations";
import { Countdown } from "./countdown";
import { Reveal } from "./reveal";
import { RsvpSection } from "./rsvp";
import { RundownSection } from "./celebration-details";
import { BirthdayKeepsake } from "./birthday-keepsake";
import { BirthdayWish } from "./birthday-wish";
import { CelebrationEffects } from "./celebration-effects";
import { FloralGarland } from "./florals";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";

const colors = [{ name: "Blush Pink", color: "#f5b1c3" }, { name: "Butter Yellow", color: "#f7e396" }, { name: "Baby Blue", color: "#bed9ed" }, { name: "Lilac", color: "#d7c6ed" }, { name: "Mint", color: "#c2dfca" }, { name: "Cream", color: "#fff5df" }];

export function Invitation() {
  const params = useSearchParams();
  const guest = normalizeGuest(params.get("to"));
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const main = useRef<HTMLElement>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const music = audio.current;
    return () => { music?.pause(); };
  }, []);

  useEffect(() => {
    if (!opened) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActiveSection(entry.target.id === "welcome" ? "" : entry.target.id);
    }, { rootMargin: "-10% 0px -55% 0px" });
    ["welcome", "details", "dress-code", "rsvp", "wishes"].forEach(id => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [opened]);

  function startMusic() {
    const music = audio.current;
    if (!music) return;
    music.volume = .35;
    void music.play().then(() => { setPlaying(true); setMusicError(false); }).catch(() => { setPlaying(false); setMusicError(true); });
  }
  function toggleMusic() {
    if (playing) { audio.current?.pause(); setPlaying(false); } else startMusic();
  }
  function openInvitation() {
    setOpened(true);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  }

  return <div className="invitation-shell">
    <audio ref={audio} src="/audio/ABBA%20-%20Dancing%20Queen%20(Official%20Music%20Video).mp3" loop preload="none" onError={() => { setPlaying(false); setMusicError(true); }} aria-hidden="true"/>
    <AnimatePresence>{!opened && <Envelope guest={guest} onOpening={startMusic} onOpen={openInvitation}/>}</AnimatePresence>
    {opened && <>
      <CelebrationEffects/>
      <a href="#rsvp" className="skip-link">Skip to RSVP</a>
      <main ref={main} tabIndex={-1} className="invitation-main" id="top">
        <div className="invitation-topline"><span>ALLETA&apos;S SWEET SEVENTEEN</span><Heart size={12}/><span>18.12.2026</span></div>
        <section className="hero-section gingham" id="welcome">
          <div className="hero-lace"/>
          <motion.div initial={reduce ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .25 }} className="hero-content">
            <FloralGarland className="hero-garland"/><p className="eyebrow">You&apos;re Cordially Invited to</p>
            <div className="hero-title"><h1><span className="hero-firstname">Alleta</span><span className="hero-birthday">Sweet Seventeen</span></h1></div>
            <BirthdayKeepsake guest={guest}/>
            <div className="date-ribbon"><span>DECEMBER</span><strong>18</strong><span>FRIDAY · 2026</span></div>
            <p className="hero-description">Seventeen candles. A thousand dreams.<br/>And you, right here with me.</p>
            <div className="guest-badge"><Mail size={15}/><span>With love, for <strong className="guest-name">{guest}</strong></span></div>
            <a href="#celebration" className="scroll-hint"><span>Let the sweet moments begin</span><ChevronDown size={19}/></a>
          </motion.div>
          <Sparkle className="hero-star left"/><Sparkle className="hero-star right"/>
        </section>
        <Reveal className="intro-section section-pad" id="celebration"><p className="handwritten">a little older, a little dreamier</p><h2>A sweet chapter,<br/><span className="script">a sweeter celebration.</span></h2><p>With a heart full of dreams and a little sparkle in my step, I&apos;m turning seventeen. Join me for an evening of laughter, love, and memories we&apos;ll hold onto forever.</p><Divider/><Countdown/></Reveal>
        <Reveal className="event-section section-pad" id="details"><p className="eyebrow">The sweetest rendezvous</p><h2>You&apos;re on <span className="script">the list.</span></h2>
          <div className="event-card paper-card"><div className="event-card-header"><span>LET&apos;S MAKE A MEMORY</span><Sparkles size={17}/></div>
            <div className="event-detail"><span className="detail-icon"><CalendarDays size={22}/></span><div><span className="eyebrow">The date</span><h3>Friday, December 18, 2026</h3></div></div>
            <div className="event-detail"><span className="detail-icon"><Clock3 size={22}/></span><div><span className="eyebrow">The time</span><h3>5:00 PM – 8:00 PM</h3><p>17:00 – 20:00 WIB · UTC+7</p></div></div>
            <div className="event-detail"><span className="detail-icon"><MapPin size={22}/></span><div><span className="eyebrow">The place</span><h3>{EVENT.venue}</h3><p>A lovely place for a lovely evening.</p></div></div>
            <a className="button primary w-full" href={EVENT.maps} target="_blank" rel="noopener noreferrer"><Navigation size={17}/>Open in Google Maps</a>
            <div className="calendar-actions"><a className="button secondary" href={calendarUrl} target="_blank" rel="noopener noreferrer"><CalendarDays size={16}/>Add to Calendar</a><a className="icon-button" href="/aletta-seventeen.ics" download="alleta-seventeen.ics" aria-label="Download calendar event"><Download size={18}/></a></div>
          </div>
          <div className="venue-preview"><div className="map-placeholder" aria-hidden="true"><MapPin size={31}/><span>Djati Seruni Cafe</span><small>A sweet little destination</small></div><iframe title="Map preview of Djati Seruni Cafe" src="https://maps.google.com/maps?cid=14715172688872596174&hl=en&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/><a href={EVENT.maps} target="_blank" rel="noopener noreferrer"><MapPin size={15}/><span>Meet me at Djati Seruni Cafe</span></a></div>
        </Reveal>
        <RundownSection/>
        <Reveal className="dress-section section-pad" id="dress-code"><div className="dress-icon"><Shirt size={27}/></div><p className="eyebrow">A little note on what to wear</p><h2>Pretty in <span className="script">pastels.</span></h2><p className="dress-theme">Pastel Colors Only</p><p className="section-intro">Wear your favorite light pastel shade.<br/>Any soft, cheerful color is welcome.</p><div className="swatch-grid">{colors.map(color => <div key={color.name}><span className="color-swatch" style={{ backgroundColor: color.color }}/><span>{color.name}</span></div>)}</div><div className="dress-warning"><span><Shirt size={15}/>Strictly No Dark Colors</span><p>All light pastel shades are welcome, not just pink! Please avoid black, navy, and all other dark colors. Let&apos;s keep the evening bright and cheerful.</p></div><Sparkle className="dress-sparkle"/></Reveal>
        <BirthdayWish/>
        <RsvpSection guest={guest}/>
        <footer className="invitation-footer stripes"><Bow/><p className="eyebrow">The best memories have you in them</p><h2 className="script">See you, sweet soul.</h2><p>With love and a little sparkle,</p><p className="footer-name">Alleta</p><Divider/><span className="footer-date">DECEMBER 18, 2026 · SWEET SEVENTEEN</span><a className="back-top" href="#top">Back to the sweet beginning</a></footer>
      </main>
      <nav className="bottom-nav" aria-label="Invitation navigation">{[{ id: "details", label: "Details", icon: CalendarDays }, { id: "dress-code", label: "Dress Code", icon: Shirt }, { id: "rsvp", label: "RSVP", icon: PartyPopper }, { id: "wishes", label: "Wishes", icon: Heart }].map(({ id, label, icon: Icon }) => <a key={id} href={`#${id}`} className={activeSection === id ? "nav-current" : ""} aria-current={activeSection === id ? "location" : undefined} onClick={() => setActiveSection(id)}><Icon size={18}/><span>{label}</span>{activeSection === id && <motion.span className="nav-bookmark" layoutId="nav-bookmark" transition={{ type: "spring", stiffness: 320, damping: 30 }}/>}</a>)}</nav>
      <button className={`music-button ${playing ? "is-playing" : ""}`} type="button" onClick={toggleMusic} aria-label={playing ? "Mute background music" : "Play background music"} aria-pressed={playing}>{playing ? <Volume2 size={19}/> : <VolumeX size={19}/>}<Music2 size={9} className="music-mini"/></button>
      {musicError && <p className="music-status" role="status">Tap the music button to try again.</p>}
    </>}
  </div>;
}
