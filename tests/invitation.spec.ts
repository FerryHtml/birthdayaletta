import { test, expect, type Page } from "@playwright/test";
import type { Rsvp } from "../src/lib/rsvp-store";

// UI tests use an isolated API; the Neon integration has its own test file.
test.beforeEach(async ({ page }) => {
  let records: Rsvp[] = [];
  await page.route("**/api/rsvps", async route => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: { records } });
      return;
    }
    const input = route.request().postDataJSON();
    const existing = records.find(record => record.name.toLowerCase() === input.name.toLowerCase());
    const record: Rsvp = {
      ...input, id: existing?.id || `test-${records.length + 1}`,
      guests: input.attendance === "accepts" ? 1 : 0,
      createdAt: existing?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    records = [record, ...records.filter(row => row.id !== record.id)];
    await route.fulfill({ json: { record } });
  });
});

async function openInvitation(page: Page, name = "Mami & Yefta") {
  await page.goto(`/?to=${encodeURIComponent(name)}`);
  await page.getByRole("button", { name: "Open Invitation" }).click();
  await expect(page.getByRole("navigation", { name: "Invitation navigation" })).toBeVisible();
}

test("personal cover, open animation, local audio, and mobile layout", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/?to=Mami%20%26%20Yefta");
  await expect(page.locator(".envelope-address")).toContainText("Dear, Mami & Yefta");
  await page.screenshot({ path: "test-results/cover-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Open Invitation" }).click();
  await expect(page.locator(".guest-badge")).toContainText("Mami & Yefta");
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue("Mami & Yefta");
  await expect.poll(() => page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(false);
  await page.getByRole("button", { name: "Mute background music" }).click();
  await expect.poll(() => page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(true);
  await page.getByRole("button", { name: "Play background music" }).click();
  await expect(page.getByRole("button", { name: "Mute background music" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const section of await page.locator(".invitation-main>section").all()) {
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: "test-results/invitation-mobile.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("default guest and safe name rendering", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".envelope-address")).toContainText("Dear, Special Guest");
  await page.goto("/?to=%20%20");
  await expect(page.locator(".envelope-address")).toContainText("Dear, Special Guest");
  await page.goto(`/?to=${encodeURIComponent("<script>alert(1)</script> Zoë")}`);
  await expect(page.locator(".envelope-address")).toContainText("<script>alert(1)</script> Zoë");
  expect(await page.locator(".envelope-address script").count()).toBe(0);
});

test("RSVP acceptance reserves one seat and wish survives reload", async ({ page }) => {
  await openInvitation(page, "Eugeneo");
  await expect(page.getByLabel("Number of guests")).toHaveCount(0);
  await page.getByRole("textbox", { name: "A birthday wish" }).fill("Happy seventeen! May all your dreams bloom.");
  await page.getByRole("button", { name: "Send My RSVP" }).click();
  await expect(page.getByRole("button", { name: "RSVP Saved" })).toBeDisabled();
  await expect(page.locator(".wish-wall")).toContainText("May all your dreams bloom.");
  const { records } = await page.evaluate(async () => (await fetch("/api/rsvps")).json());
  expect(records).toMatchObject([{ name: "Eugeneo", attendance: "accepts", guests: 1 }]);
  await page.reload();
  await page.getByRole("button", { name: "Open Invitation" }).click();
  await expect(page.locator(".wish-wall")).toContainText("May all your dreams bloom.");
  await expect(page.locator(".wish-wall article")).toHaveCount(1);
});

test("declining stores zero guests and appears on the public wall without a wish", async ({ page }) => {
  await openInvitation(page, "Angel");
  await page.getByLabel("Regretfully Declines").check();
  await expect(page.getByLabel("Number of guests")).toHaveCount(0);
  await page.getByRole("button", { name: "Send My RSVP" }).click();
  await expect(page.getByRole("button", { name: "RSVP Saved" })).toBeDisabled();
  const { records } = await page.evaluate(async () => (await fetch("/api/rsvps")).json());
  expect(records[0].guests).toBe(0);
  await expect(page.locator(".wish-wall article")).toContainText("Angel");
  await expect(page.locator(".wish-attendance")).toHaveText("Unable to attend");
  await expect(page.locator(".empty-wish")).toHaveCount(0);
});

test("RSVP works when browser storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("Storage blocked"); }; });
  await openInvitation(page);
  await page.getByRole("textbox", { name: "A birthday wish" }).fill("Sending you birthday love!");
  await page.getByRole("button", { name: "Send My RSVP" }).click();
  await expect(page.locator(".form-status")).toContainText("Your RSVP has been sent");
  await expect(page.locator(".wish-wall")).toContainText("Sending you birthday love!");
});

test("a failed save preserves input and can be retried without a false success", async ({ page }) => {
  let fail = true;
  await page.route("**/api/rsvps", async route => {
    if (route.request().method() === "POST" && fail) {
      fail = false;
      await route.fulfill({ status: 503, json: { error: "Your RSVP could not be sent. Please try again shortly." } });
    } else await route.fallback();
  });
  await openInvitation(page, "Laura");
  await page.getByRole("textbox", { name: "A birthday wish" }).fill("Keep this lovely wish.");
  await page.getByRole("button", { name: "Send My RSVP" }).click();
  await expect(page.locator(".form-status")).toContainText("Your RSVP could not be sent");
  await expect(page.getByRole("textbox", { name: "A birthday wish" })).toHaveValue("Keep this lovely wish.");
  await expect(page.getByRole("button", { name: "RSVP Saved" })).toHaveCount(0);
  await page.getByRole("button", { name: "Send My RSVP" }).click();
  await expect(page.getByRole("button", { name: "RSVP Saved" })).toBeDisabled();
  await page.getByRole("button", { name: "Edit my response" }).click();
  await page.getByLabel("Regretfully Declines").check();
  await page.getByRole("button", { name: "Send My RSVP" }).click();
  await expect(page.locator(".wish-wall article")).toHaveCount(1);
  await expect(page.locator(".wish-attendance")).toHaveText("Unable to attend");
});

test("a failed response feed shows a retry instead of a misleading empty wall", async ({ page }) => {
  let fail = true;
  await page.route("**/api/rsvps", async route => {
    if (route.request().method() === "GET" && fail) {
      await route.fulfill({ status: 503, json: { error: "Unavailable" } });
    } else await route.fallback();
  });
  await openInvitation(page);
  await expect(page.locator(".wish-status")).toContainText("Responses could not be loaded");
  await expect(page.locator(".empty-wish")).toHaveCount(0);
  fail = false;
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(page.locator(".empty-wish")).toBeVisible();
});

test("countdown uses UTC+7, clamps after event, and event links are correct", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-17T10:00:00Z"));
  await openInvitation(page);
  await expect(page.locator(".countdown-cell>span")).toHaveText(["01", "00", "00", "00"]);
  await page.clock.setFixedTime(new Date("2026-12-17T10:00:01Z"));
  await expect(page.locator(".countdown-cell>span")).toHaveText(["00", "23", "59", "59"]);
  await page.clock.setFixedTime(new Date("2026-12-18T10:00:01Z"));
  await expect(page.locator(".countdown-cell>span")).toHaveText(["00", "00", "00", "00"]);
  await expect(page.locator(".countdown-wrap")).toContainText("The sweet day has arrived");
  await expect(page.getByRole("link", { name: "Open in Google Maps" })).toHaveAttribute("href", /0xcc36cb98a0c7e2ce/);
  const calendar = new URL(await page.getByRole("link", { name: "Add to Calendar", exact: true }).getAttribute("href") || "");
  expect(calendar.searchParams.get("dates")).toBe("20261218T100000Z/20261218T130000Z");
  const ics = await page.request.get("/aletta-seventeen.ics");
  expect(await ics.text()).toContain("DTSTART:20261218T100000Z");
  await expect(page.getByText("No Pink or Dark Colors", { exact: true })).toBeVisible();
  expect(await page.getByRole("navigation").getByRole("link", { name: /studio|links/i }).count()).toBe(0);
});

test("all 47 guest links, filters, special characters, copy, WhatsApp template", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/links");
  await expect(page.locator(".guest-row")).toHaveCount(47);
  await expect(page.locator(".guest-group")).toHaveCount(7);
  await page.getByRole("button", { name: "Family", exact: true }).click();
  await expect(page.locator(".guest-row")).toHaveCount(3);
  const family = page.locator(".guest-row").filter({ has: page.getByRole("heading", { name: "Mami & Yefta", exact: true }) });
  await family.getByRole("button", { name: "Copy Link" }).click();
  await expect(family.getByRole("button", { name: "Copied!" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${new URL(page.url()).origin}/?to=Mami%20%26%20Yefta`);
  const whatsapp = new URL(await family.getByRole("link", { name: "Share via WhatsApp" }).getAttribute("href") || "");
  expect(whatsapp.searchParams.get("text")).toContain("Dear Mami & Yefta,");
  expect(whatsapp.searchParams.get("text")).toContain("Please avoid pink and all dark shades, including black, navy, and other deep colors.");
  expect(whatsapp.searchParams.get("text")).toContain("/?to=Mami%20%26%20Yefta");
  await page.getByRole("button", { name: "All Guests", exact: true }).click();
  await page.getByRole("textbox", { name: "Search guests" }).fill("Nichelle");
  await expect(page.locator(".guest-row")).toHaveCount(1);
  await expect(page.locator(".guest-row")).toContainText("Nichelle (IPA 2)");
  await page.getByRole("textbox", { name: "Search guests" }).fill("no such name");
  await expect(page.getByRole("heading", { name: "No guests found" })).toBeVisible();
  await page.getByRole("button", { name: "Show All Guests" }).click();
  await page.screenshot({ path: "test-results/links-mobile.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("centered 480px desktop invitation and 320px small screens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openInvitation(page);
  expect((await page.locator(".invitation-shell").boundingBox())?.width).toBe(480);
  await page.screenshot({ path: "test-results/invitation-desktop.png" });
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("/links");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("reduced motion and missing client UUID do not prevent a shared RSVP", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("aletta-rsvp-v1", "broken JSON");
    Object.defineProperty(crypto, "randomUUID", { value: undefined });
  });
  await openInvitation(page, "Laura");
  await expect(page.getByRole("heading", { name: "Alleta Sweet Seventeen" })).toBeVisible();
  await page.getByRole("textbox", { name: "A birthday wish" }).fill("A beautiful new chapter awaits!");
  await page.getByRole("button", { name: "Send My RSVP" }).click();
  await expect(page.locator(".wish-wall")).toContainText("A beautiful new chapter awaits!");
  const { records } = await page.evaluate(async () => (await fetch("/api/rsvps")).json());
  expect(records[0].name).toBe("Laura");
});

test("ribbon opens the invitation and keyboard flips the personal keepsake", async ({ page }) => {
  await page.goto("/?to=Laura");
  await page.getByRole("button", { name: "Untie the Ribbon", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".cover")).toHaveCount(0);
  const keepsake = page.getByRole("button", { name: "Turn over the birthday keepsake" });
  await keepsake.focus();
  await page.keyboard.press("Enter");
  await expect(keepsake).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".keepsake-back")).toHaveAttribute("aria-hidden", "false");
  await expect(page.locator(".keepsake-back")).toContainText("Laura");
  await expect(page.locator(".confetti-piece")).not.toHaveCount(0);
  await page.keyboard.press("Space");
  await expect(keepsake).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".confetti-piece")).toHaveCount(0, { timeout: 3500 });
});

test("birthday candles can be blown out and relit, with reduced motion respected", async ({ page }) => {
  await openInvitation(page);
  await page.getByRole("button", { name: "Make a Birthday Wish" }).click();
  await expect(page.locator(".cake-interaction")).toHaveClass(/candles-out/);
  await expect(page.locator(".little-wish-status")).toContainText("May it come true!");
  await expect(page.locator(".confetti-piece")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Light the Candles Again" }).click();
  await expect(page.locator(".cake-interaction")).not.toHaveClass(/candles-out/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".petal-layer")).toHaveCount(0);
  await expect(page.locator(".confetti-piece")).toHaveCount(0, { timeout: 3500 });
  await page.getByRole("button", { name: "Make a Birthday Wish" }).click();
  await expect(page.locator(".little-wish-status")).toContainText("May it come true!");
  await expect(page.locator(".confetti-piece")).toHaveCount(0);
});
