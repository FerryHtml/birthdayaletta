export const EVENT = {
  name: "Aletta Freola Taglia",
  title: "Aletta Freola Taglia's Sweet Seventeen",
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
  details: "An evening of sweet memories. Dress code: pastel colors only. Strictly no dark colors.",
  location: EVENT.venue,
  ctz: "Asia/Jakarta",
})}`;
