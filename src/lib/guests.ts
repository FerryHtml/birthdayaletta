import { DRESS_CODE_NOTE } from "./event";

export const guestGroups: Record<string, string[]> = {
  "IPS 1": ["Angel", "Jordan", "Jennifer", "Christo", "Almira", "Reuben", "Stephen"],
  "IPS 2": ["Dutta", "Kimiko", "Aurea", "Felicia", "Avner", "Lesharo", "Adelio"],
  "IPS 3": ["Remikha", "Bob", "Kevin", "Leontius", "Jansen", "Daevin", "Galaksi", "Syallom", "Helen", "Lionel", "Aurel", "Gaylen", "Rachel", "Deven", "Darell"],
  "IPA 3": ["Nicholas", "Christiank", "Nichelle (IPA 2)"],
  WM: ["Gabriel", "Reyes"],
  HFO: ["Laura", "Ulie", "Kirana", "Jehuda", "Rado", "Deron", "Joel", "Eugeneo", "Divanya", "Clara"],
  Family: ["Mami & Yefta", "Aunty Nta & Family", "Aunty & Family"],
};

export function guestLink(origin: string, name: string) {
  return `${origin}/?to=${encodeURIComponent(name)}`;
}

export function whatsappLink(origin: string, name: string) {
  const message = `Dear ${name},\n\nYou're cordially invited to Alleta Freola Taglia's Sweet Seventeen!\n\nFriday, December 18, 2026\n5:00 PM – 8:00 PM WIB\nDjati Seruni Cafe\nDress code: choose one pastel color from the invitation palette.\n${DRESS_CODE_NOTE}\n\nOpen your personal invitation and RSVP here:\n${guestLink(origin, name)}\n\nLet's make sweet memories together. See you there!`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
