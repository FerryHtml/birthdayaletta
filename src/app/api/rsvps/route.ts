import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { database } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookieName = "alleta-rsvp-edit";
const noCache = { "Cache-Control": "no-store" };

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: noCache });
}

export async function GET() {
  try {
    const sql = database();
    const records = await sql`
      SELECT id, name, attendance, guests, message,
             created_at AS "createdAt", updated_at AS "updatedAt"
      FROM invitation_rsvps ORDER BY updated_at DESC
    `;
    return NextResponse.json({ records }, { headers: noCache });
  } catch {
    return error("Responses could not be loaded. Please try again shortly.", 503);
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return error("This request is not allowed.", 403);
  if (Number(request.headers.get("content-length")) > 8192) return error("Your response is too long.", 413);

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 8192) return error("Your response is too long.", 413);
    body = JSON.parse(text);
  } catch {
    return error("Please send a valid RSVP.", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return error("Please send a valid RSVP.", 400);
  const input = body as Record<string, unknown>;
  if (typeof input.name !== "string" || typeof input.message !== "string"
    || (input.attendance !== "accepts" && input.attendance !== "declines")) {
    return error("Please enter your name and choose whether you will attend.", 400);
  }
  const name = input.name.trim().replace(/\s+/g, " ");
  const message = input.message.trim();
  if (!name || name.length > 100 || message.length > 600 || /[\u0000-\u001f\u007f]/.test(name)
    || message.includes("\u0000")) return error("Please use a name up to 100 characters and a wish up to 600 characters.", 400);

  const existingToken = request.cookies.get(cookieName)?.value;
  const token = existingToken && /^[a-f0-9]{64}$/.test(existingToken) ? existingToken : randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const guests = input.attendance === "accepts" ? 1 : 0;

  try {
    const sql = database();
    const records = await sql`
      INSERT INTO invitation_rsvps (guest_key, name, attendance, guests, message, edit_token_hash)
      VALUES (${name.toLocaleLowerCase("en-US")}, ${name}, ${input.attendance}, ${guests}, ${message}, ${tokenHash})
      ON CONFLICT (guest_key) DO UPDATE
      SET name = EXCLUDED.name, attendance = EXCLUDED.attendance, guests = EXCLUDED.guests,
          message = EXCLUDED.message, updated_at = now()
      WHERE invitation_rsvps.edit_token_hash = EXCLUDED.edit_token_hash
      RETURNING id, name, attendance, guests, message, created_at AS "createdAt", updated_at AS "updatedAt"
    `;
    if (!records[0]) return error("This name has already sent an RSVP. Please use the same browser to update it.", 409);
    const response = NextResponse.json({ record: records[0] }, { headers: noCache });
    response.cookies.set(cookieName, token, {
      httpOnly: true, sameSite: "strict", secure: request.nextUrl.protocol === "https:",
      path: "/api/rsvps", maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch {
    return error("Your RSVP could not be sent. Please try again shortly.", 503);
  }
}
