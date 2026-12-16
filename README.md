# Techstars Startup Weekend Siliguri 2027 — website

Production Next.js site for **startupweekend.sbs**. Six pages: Home, People, Schedule, FAQs, Tickets, Contact.

## What was built

| Area | Notes |
| --- | --- |
| **Hero** | Animated typography, draggable chat bubbles and a countdown to the first event date in IST. During 16–18 April the counter shows the event day. |
| **People** | Profiles grouped by programme role, with initials for missing photos. |
| **Home** | Editorial About with scroll-lit copy; masonry highlights wall with lightbox and video viewer; AI Edition with an interactive generative "token field", organic area blobs and a prompt-log of starting points; role rows; benefits on a self-drawing thread; partner logos on white plates; a "54" finale. |
| **Schedule** | Three distinct days: speech bubbles (Fri), building blocks on blueprint paper (Sat), a printed receipt (Sun). |
| **FAQs** | Accessible accordion (answers server-rendered and crawlable), jump index, deep links, "The short version" direct-answer block for answer engines. |
| **Tickets** | Tilting ticket object with a COMING SOON stamp, inclusions, a disabled "Registration coming soon" button. No checkout or payment UI. |
| **Contact** | Letter-style form posting to a real server endpoint (Resend), tracked contact links, venue card with Google Maps directions. |
| **SEO / AEO / GEO** | Per-page titles and descriptions from the brief, canonicals, `sitemap.xml`, `robots.txt`, OG image, manifest. JSON-LD: Organization, WebSite, Place, Event (price only, no "on sale" availability), BreadcrumbList per page, FAQPage. |

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis · Framer Motion.

## Project structure

```
app/                  routes, layout, metadata, sitemap/robots/OG, /api/contact
components/
  animation/          Lenis provider, intro loader, reveals, marquee
  hero/               typographic hero and event countdown
  home/               homepage sections
  gallery/            masonry wall, placeholder art, lightbox
  forms/              contact form
  schedule/ faq/ tickets/ contact/ layout/ ui/ illustrations/ seo/
lib/
  site.ts             official event entity data (single source of truth)
  content.ts          approved copy from the Website Brief
  media.ts            previous-edition gallery slots  ← add real photos/videos here
  seo.ts              metadata + structured data
  contact.ts          shared form validation
hooks/                reduced motion, graphics tier, media queries
public/brand          logos (trimmed from the brand kit, otherwise unmodified)
public/partners       partner logos from the brand kit
public/archive-assets  put previous-edition media here
styles/globals.css    design tokens and global styles
```

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

`npm run typecheck` runs TypeScript.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes (prod) | Canonical origin. Default `https://startupweekend.sbs`. |
| `RESEND_API_KEY` | for the form | Resend API key (server-only). |
| `CONTACT_FROM_EMAIL` | for the form | Sender on a domain verified in Resend, e.g. `Startup Weekend Siliguri <website@startupweekend.sbs>`. |
| `CONTACT_TO_EMAIL` | no | Inbox for enquiries. Defaults to the organiser email in `lib/site.ts` when unset. |
| `NEXT_PUBLIC_GSC_VERIFICATION` | no | Google Search Console meta-tag token. |
| `NEXT_PUBLIC_GA_ID` | no | GA4 measurement ID. Enables the analytics events below. |

## Contact form setup (Resend)

1. Create a Resend account and **add and verify the domain `startupweekend.sbs`** (Resend gives you DNS records to add at the registrar).
2. Create an API key with "Sending access".
3. Set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` (and optionally `CONTACT_TO_EMAIL`) in Vercel → Project → Settings → Environment Variables, then redeploy.
4. Send a test message from `/contact` and confirm it arrives at `contact@startupweekend.sbs`. Replies go straight to the sender (`reply_to`).

Until the key is set, the endpoint returns `503 not_configured` and the form tells visitors the message was **not** sent and shows the email address and phone number instead. It never shows a fake success.

Protection built in: server-side validation, honeypot field, minimum fill time, same-origin check, per-IP rate limit (best effort per serverless instance), payload size limit, HTML escaping, no secrets in client code.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, **Add New → Project**, import the repo. The framework is detected as Next.js; keep the default build settings.
3. Add the environment variables above (Production and Preview).
4. Deploy, then in **Settings → Domains** add `startupweekend.sbs` (and `www.startupweekend.sbs` redirecting to it) and follow the DNS instructions.
5. After launch: verify in Google Search Console, submit `https://startupweekend.sbs/sitemap.xml`, and check structured data with Google's Rich Results Test.

## Analytics events

`lib/analytics.ts` sends these to GA4 / `dataLayer` when configured: `ticket_cta_click`, `gallery_open`, `video_play`, `faq_toggle`, `contact_email_click`, `contact_phone_click`, `directions_click`, `contact_form_submit`. Page views come from GA4 itself.

## Before launch: things only the organisers can supply

- **Partner tiers.** The brief names Techstars and Google for Startups as global partners. The other brand-kit logos (Brex, GoDaddy Registry, TiE Siliguri, Inspiria) were placed into the Technology and Academic/Community tiers as a best guess. Confirm in `lib/content.ts` → `partnerTiers`. Techstars is shown as text because no standalone Techstars logo was supplied.
- **Registration.** When it opens, update `tickets` copy in `lib/content.ts`, swap the disabled button for the real link, and only then add availability to the Event schema in `lib/seo.ts`.

## Lite package setup

Copy the entire public/archive-assets directory from the original startupweekend-main.zip into public/ before building. This version uses the original filenames.

## Homepage media and interaction

- Gallery photos keep their original resolution. Next Image supplies responsive AVIF or WebP versions for thumbnails and the lightbox.
- MP4 playback is user initiated. The v query parameter contains the first 12 hex digits of the file SHA-256 to allow long-lived caching. When replacing a clip, update the v parameter with its new hash in `lib/media.ts`. Keep the MP4 index at the front for fast startup.
- The fixed-size mouse pointer uses `public/dot.svg` and CSS. Native editing cursors and video controls are retained.
- Check the home page with reduced motion, touch input and a desktop mouse. Verify all five Journey panels are reachable and the gallery can open, play and close each clip.
