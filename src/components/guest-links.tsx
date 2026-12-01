"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Link2, MessageCircle, Search } from "lucide-react";
import { guestGroups, guestLink, whatsappLink } from "@/lib/guests";
import { Bow, Divider } from "./decorations";

export function GuestLinks() {
  const [origin, setOrigin] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Guests");
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(""), 2200); return () => clearTimeout(timer); }, [copied]);
  const total = Object.values(guestGroups).flat().length;
  const filtered = Object.entries(guestGroups).filter(([group]) => category === "All Guests" || group === category).map(([group, names]) => [group, names.filter(name => `${name} ${group}`.toLowerCase().includes(search.toLowerCase().trim()))] as const).filter(([, names]) => names.length);
  const count = filtered.reduce((sum, [, names]) => sum + names.length, 0);

  async function copy(name: string) {
    const link = guestLink(origin, name);
    setCopyError("");
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(link);
      else {
        const textarea = document.createElement("textarea");
        textarea.value = link; textarea.style.position = "fixed"; textarea.style.opacity = "0";
        document.body.appendChild(textarea); textarea.select();
        const success = document.execCommand("copy"); textarea.remove();
        if (!success) throw new Error("Clipboard unavailable");
      }
      setCopied(name);
    } catch { setCopyError(link); }
  }
  return <main className="links-page"><header className="links-header stripes"><Bow/><p className="eyebrow">A little something, just for them</p><h1>Guest Link <span className="script">Studio</span></h1><p>Personal invitations for every lovely guest.</p><span className="links-count"><Link2 size={15}/>{total} guests · 7 circles of love</span></header>
    <div className="links-body"><div className="links-toolbar"><label className="search-box"><Search size={19}/><input aria-label="Search guests" placeholder="Find a name or a group…" value={search} onChange={e => setSearch(e.target.value)}/></label><div className="category-filters" aria-label="Guest groups">{["All Guests", ...Object.keys(guestGroups)].map(group => <button type="button" key={group} className={category === group ? "active" : ""} aria-pressed={category === group} onClick={() => setCategory(group)}>{group}</button>)}</div></div>
      <p className="results-count" role="status">{count} {count === 1 ? "guest" : "guests"} {search ? `matching “${search}”` : "ready for a special delivery"}</p>
      {copyError && <div className="copy-fallback" role="alert"><p>Copy this personal link manually:</p><input aria-label="Personal invitation link" value={copyError} readOnly onFocus={e => e.target.select()}/></div>}
      <p className="sr-only" role="status">{copied ? `Link copied for ${copied}` : ""}</p>
      {filtered.map(([group, names]) => <section className="guest-group" key={group}><div className="group-title"><h2>{group}</h2><span>{names.length} {names.length === 1 ? "guest" : "guests"}</span></div><div className="guest-list">{names.map(name => <article className="guest-row" key={name}><div className="guest-row-name"><span className="guest-initial">{name[0]}</span><h3>{name}</h3></div><div className="guest-row-actions"><button type="button" className="button secondary" onClick={() => copy(name)} disabled={!origin}>{copied === name ? <Check size={15}/> : <Copy size={15}/>}<span>{copied === name ? "Copied!" : "Copy Link"}</span></button><a className="button whatsapp" href={origin ? whatsappLink(origin, name) : undefined} aria-disabled={!origin} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/><span>Share via WhatsApp</span></a></div></article>)}</div></section>)}
      {count === 0 && <div className="no-results"><Search size={30}/><h2>No guests found</h2><p>Try another name or choose a different group.</p><button type="button" className="button secondary" onClick={() => { setSearch(""); setCategory("All Guests"); }}>Show All Guests</button></div>}
      <Divider/><Link className="preview-link" href="/" target="_blank">Preview the Invitation<ExternalLink size={15}/></Link><p className="links-footnote">Every link opens a personal invitation.<br/>WhatsApp messages are ready to share in English.</p>
    </div>
  </main>;
}
