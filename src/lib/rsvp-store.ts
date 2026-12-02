export type Rsvp = {
  id: string;
  name: string;
  attendance: "accepts" | "declines";
  guests: number;
  message: string;
  createdAt: string;
  updatedAt: string;
};

export type RsvpInput = Pick<Rsvp, "name" | "attendance" | "message">;

export const rsvpStore = {
  async list(signal?: AbortSignal): Promise<Rsvp[]> {
    const response = await fetch("/api/rsvps", { cache: "no-store", signal });
    if (!response.ok) throw new Error("Responses could not be loaded. Please try again shortly.");
    const data = await response.json();
    return data.records;
  },
  async save(input: RsvpInput): Promise<Rsvp> {
    const response = await fetch("/api/rsvps", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Your RSVP could not be sent. Please try again shortly.");
    return data.record;
  },
};
