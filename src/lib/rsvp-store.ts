export type Rsvp = {
  id: string;
  name: string;
  attendance: "accepts" | "declines";
  guests: number;
  message: string;
  createdAt: string;
};

const STORAGE_KEY = "aletta-rsvp-v1";
export const RSVP_CHANGED = "aletta-rsvp-changed";

function validRecord(value: unknown): value is Rsvp {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return typeof row.id === "string" && typeof row.name === "string" && row.name.length <= 100
    && (row.attendance === "accepts" || row.attendance === "declines")
    && typeof row.guests === "number" && Number.isInteger(row.guests) && row.guests >= 0 && row.guests <= 10
    && typeof row.message === "string" && row.message.length <= 600
    && typeof row.createdAt === "string" && !Number.isNaN(Date.parse(row.createdAt));
}

// Replace this adapter with API requests to share responses across devices.
// Local storage intentionally keeps responses on the current browser only.
export const rsvpStore = {
  list(): Rsvp[] {
    try {
      const rows: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(rows) ? rows.filter(validRecord) : [];
    } catch { return []; }
  },
  save(input: Omit<Rsvp, "id" | "createdAt">): { record: Rsvp; persisted: boolean } {
    const id = globalThis.crypto?.randomUUID?.() ?? `rsvp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const record: Rsvp = { ...input, guests: input.attendance === "accepts" ? 1 : 0, id, createdAt: new Date().toISOString() };
    let persisted = true;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...this.list()].slice(0, 200))); }
    catch { persisted = false; }
    window.dispatchEvent(new CustomEvent<Rsvp>(RSVP_CHANGED, { detail: record }));
    return { record, persisted };
  },
};
