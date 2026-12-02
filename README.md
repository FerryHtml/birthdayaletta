# Alleta's Sweet Seventeen

A mobile-first, English-language birthday invitation built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, and lucide-react.

## Run locally

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. Personalized invitations use `/?to=Eugeneo` or `/?to=Mami%20%26%20Yefta`. Without a name, the cover greets **Special Guest**.

The separate `/links` utility contains all 47 guests in seven groups, search and category filters, personal link copying, and English WhatsApp messages. It is intentionally absent from invitation navigation. Links use the current site's origin, so generate and share links from your deployed domain when going live. This utility is not password protected.

## Configuration

- `src/lib/event.ts`: event details, exact Google Maps link, UTC+7 countdown, and Google Calendar URL.
- `src/lib/guests.ts`: guest groups, personal URLs, WhatsApp message template.
- `src/lib/rsvp-store.ts`: typed RSVP storage adapter. Replace `list` and `save` with API/database calls for shared, cross-device responses. Update the related component to await them and replace the device-local confirmation copy.
- `src/app/globals.css`: palette, gingham, stripe patterns, paper details, and responsive layout.
- `public/aletta-seventeen.ics`: downloadable calendar event; update it alongside event configuration.
- `public/audio/ABBA - Dancing Queen (Official Music Video).mp3`: user-provided background music, played on invitation opening and looped. Update the audio source in `src/components/invitation.tsx` to change tracks. The previous original instrumental remains at `public/audio/pastel-reverie.wav` and can be regenerated with `node scripts/generate-music.mjs`.

## RSVP behavior

Each invitation is for the named guest only, with no additional guests due to limited seating. The RSVP form has no guest-count selector: acceptance always records one attendee and declining records zero.

Responses and birthday wishes are stored in the current browser's `localStorage`; they are **not sent to the host or shared between guests/devices**. Empty storage shows an invitation to write the first note, without fabricated wishes. When storage is unavailable, the current visit still displays submitted wishes and explains that they will not persist. Declined invitations store zero attendees. Up to 200 responses are retained. The wish wall displays only entries with a message.

Music begins only after the guest presses **Open Invitation**, with a floating play/mute button. Reduced-motion preferences are respected. Google Maps and Calendar open in new tabs. The map embed is optional and may be blocked by browser privacy settings; the direct Maps link remains available. Fonts are bundled at build time through `next/font`.

## Little interactive moments

- Open the envelope with its main button or by tapping its ribbon.
- Tap the floral **17** keepsake to turn it over and reveal a personal note; desktop pointers also tilt the card gently.
- Tap the birthday cake to blow out its candles and celebrate with pastel confetti. Tap again to relight them. This playful interaction does not submit an RSVP or post to the wish wall.
- Hand-drawn SVG flowers sway, butterflies flutter, and a small number of petals drift across the invitation. A reading ribbon tracks scroll progress, and the navigation highlights the current section.
- Confetti also celebrates a saved RSVP. Decorations and interactive transitions honor reduced-motion preferences, including changes made while the page is open.

## Verify and build

```sh
npm run typecheck
npm run test:e2e
npm run build
npm start
```

Browser tests use an installed Chrome or Edge on Windows, or Playwright Chromium elsewhere. If no supported browser is installed, run `npx playwright install chromium` first. For an already running test server, set `PLAYWRIGHT_BASE_URL`; otherwise the test runner starts the development server on port 3000.

Deploy this repository to a Next.js-compatible host. No database credentials or environment variables are needed for the local-storage version. The `ss cust` reference folder is preserved and is not served as a public asset.
