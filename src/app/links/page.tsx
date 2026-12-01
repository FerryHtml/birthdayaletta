import type { Metadata } from "next";
import { GuestLinks } from "@/components/guest-links";

export const metadata: Metadata = { title: "Guest Link Studio · Aletta's Seventeen" };
export default function LinksPage() { return <GuestLinks/>; }
