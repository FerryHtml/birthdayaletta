import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
const testName = `RSVP Integration ${randomUUID()}`;

test.afterAll(async () => {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await sql`DELETE FROM invitation_rsvps WHERE guest_key = ${testName.toLowerCase()}`;
  }
});

test("Neon saves one seat, shares attendance and wishes, and updates without duplicates", async ({ request, browser, baseURL }) => {
  test.setTimeout(90000);
  const created = await request.post("/api/rsvps", {
    data: { name: testName, attendance: "accepts", message: "An integration test birthday wish.", guests: 10 },
  });
  expect(created.status()).toBe(200);
  const { record } = await created.json();
  expect(record).toMatchObject({ name: testName, attendance: "accepts", guests: 1 });
  expect(created.headers()["set-cookie"]).toContain("HttpOnly");
  expect(record).not.toHaveProperty("edit_token_hash");

  const visitor = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  try {
    const publicResponse = await visitor.request.get("/api/rsvps");
    expect(publicResponse.headers()["cache-control"]).toContain("no-store");
    const { records } = await publicResponse.json();
    expect(records.find((row: { id: string }) => row.id === record.id)).toMatchObject({ name: testName, guests: 1 });
    expect(JSON.stringify(records)).not.toContain("edit_token_hash");

    const page = await visitor.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Open Invitation" }).click();
    const card = page.locator(".wish-wall article").filter({ hasText: testName });
    await expect(card).toContainText("An integration test birthday wish.");
    await expect(card.locator(".wish-attendance")).toHaveText("Attending");

    const conflict = await visitor.request.post("/api/rsvps", {
      data: { name: testName, attendance: "declines", message: "Another browser cannot overwrite this response." },
    });
    expect(conflict.status()).toBe(409);

    const updated = await request.post("/api/rsvps", {
      data: { name: testName, attendance: "declines", message: "", guests: 10 },
    });
    expect(updated.status()).toBe(200);
    expect((await updated.json()).record).toMatchObject({ id: record.id, attendance: "declines", guests: 0, message: "" });
    const latest = (await (await visitor.request.get("/api/rsvps")).json()).records;
    expect(latest.filter((row: { id: string }) => row.id === record.id)).toHaveLength(1);
    await page.reload();
    await page.getByRole("button", { name: "Open Invitation" }).click();
    await expect(page.locator(".wish-wall article").filter({ hasText: testName }).locator(".wish-attendance")).toHaveText("Unable to attend");
  } finally {
    await visitor.close();
  }
});

test("invalid RSVP and cross-origin writes are rejected before saving", async ({ request }) => {
  for (const data of [
    { name: "", attendance: "accepts", message: "" },
    { name: testName, attendance: "maybe", message: "" },
    { name: testName, attendance: "accepts", message: "x".repeat(601) },
    { name: testName, attendance: "accepts", message: null },
  ]) {
    expect((await request.post("/api/rsvps", { data })).status()).toBe(400);
  }
  const crossOrigin = await request.post("/api/rsvps", {
    headers: { Origin: "https://unrelated.example" },
    data: { name: testName, attendance: "accepts", message: "" },
  });
  expect(crossOrigin.status()).toBe(403);
});
