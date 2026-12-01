import Link from "next/link";
import { Bow } from "@/components/decorations";

export default function NotFound() {
  return <main className="not-found"><Bow/><p className="eyebrow">A little detour</p><h1>This page slipped away.</h1><p>Your invitation is waiting right here.</p><Link className="button primary" href="/">Back to the Invitation</Link></main>;
}
