export const DRESS_CODE_NOTE = "Please avoid pink and all dark shades, including black, navy, and other deep colors.";

export const DRESS_CODE_COLORS = [
  { name: "Peach", color: "#FFD6A5" },
  { name: "Lilac", color: "#E6D6F7" },
  { name: "Sage", color: "#D6EAD4" },
  { name: "Lemon", color: "#FEF3B0" },
  { name: "Mauve", color: "#E6D6E7" },
  { name: "Coral", color: "#FFC1B6" },
  { name: "Aqua", color: "#D0F0ED" },
  { name: "Sand", color: "#EAD8B0" },
  { name: "Sky", color: "#DCE6F7" },
];

export const EVENT = {
  name: "Alleta Freola Taglia",
  title: "Alleta Freola Taglia's Sweet Seventeen",
  start: "2026-12-18T17:00:00+07:00",
  end: "2026-12-18T20:00:00+07:00",
  date: "Friday, December 18, 2026",
  venue: "Djati Seruni Cafe",
  maps: "https://maps.google.com/maps/place//data=!4m2!3m1!1s0x2e69ebb5b9c19be1:0xcc36cb98a0c7e2ce?entry=s&sa=X&ved=2ahUKEwjw06KLqqyYAxXE4TgGHY5-E7AQ4kB6BAgYEAA&hl=en",
};

export function normalizeGuest(value: string | null): string {
  return value?.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 100) || "Special Guest";
}

export function countdown(now: number) {
  const seconds = Math.max(0, Math.floor((new Date(EVENT.start).getTime() - now) / 1000));
  return [Math.floor(seconds / 86400), Math.floor((seconds % 86400) / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
}

export const calendarUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams({
  action: "TEMPLATE",
  text: EVENT.title,
  dates: "20261218T100000Z/20261218T130000Z",
  details: `An evening of sweet memories. Dress code: choose one pastel color from the invitation palette. ${DRESS_CODE_NOTE}`,
  location: EVENT.venue,
  ctz: "Asia/Jakarta",
})}`;
