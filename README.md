# Ewaste Kochi — ewastekochi.com

![build](https://github.com/CodesbyFebin/Ewastekochi.com/actions/workflows/build.yml/badge.svg)
![license](https://img.shields.io/badge/license-MIT-blue)
![pages](https://img.shields.io/badge/pages-837-brightgreen)
![node](https://img.shields.io/badge/node-22.x-informational)

A fast, mobile-first, full-stack website for Ewaste Kochi, an e-waste recycling
centre in Thrippunithura, Kochi.

Built around two questions: **"Will you pick up my stuff, and what will you pay or
charge?"** and **"Will my data be safe?"** Every page answers those first — direct
answer, takeaways, steps, price factors, accept / do-not-accept, and what happens
to the data.

**837 pages · 54 services · mobile-first · evidence-only.**

No fake ratings, no invented ISO / CPCB / R2 credentials. Pricing is indicative,
confirmed at inspection. Kochi and Ernakulam district are standard coverage; other
districts are feasibility checks only.

710A Hill Palace Road, Thrippunithura, Ernakulam 682301 · +91 75005 55454 ·
info@ewastekochi.com · Mon–Sat 9–6

---

## Run it

```bash
npm install            # Node 22 required (engines: >=22)
npm run dev            # http://localhost:4321
npm run build          # static pages -> dist/client, server -> dist/server
npm run preview        # runs the built server (node dist/server/entry.mjs)
```

Environment (see `.env.example`):

| Variable | Purpose | Default |
|---|---|---|
| `ADMIN_PASSWORD` | admin sign-in | `ewaste-admin` (change it) |
| `SESSION_SECRET` | signs the admin cookie | dev-only fallback (change it) |
| `DATABASE_PATH` | SQLite file | `./data/app.db` |
| `PORT` / `HOST` | standalone server | `4321` / `0.0.0.0` |

```bash
node scripts/seed.mjs  # optional: demo bookings and leads so the admin isn't empty
npm run smoke          # boots the built server, 47 site checks
npm run funnel         # 34 checks on the AI lead funnel (chat → approval → sweep)
npm run qa             # static checks over dist: h1s, titles, canonicals, JSON-LD, broken links
```

Docker: `docker build -t ewastekochi . && docker run -p 4321:4321 -e ADMIN_PASSWORD=… ewastekochi`

---

## What is in the build

**143 pages**, median ~1,090 words of body copy per page — 40 pages over 1,200, 15 over 1,500, 11 over 2,000.

| Group | Pages |
|---|---|
| Core | `/`, `/services/`, `/itad/`, `/corporate/`, `/industries/`, `/coverage/`, `/faq/`, `/about/`, `/contact/`, `/wiki/` |
| Services (blueprint set) | home pickup, computer, laptop, IT asset disposal, data destruction, hard-drive shredding, server recycling, corporate, bulk, office pickup |
| Device & commercial pages (from the reference design) | `/scrap-price/`, `/pricing/`, `/electronic-scrap-buyers/`, `/certificate-of-destruction/`, `/printer-recycling/`, `/monitor-recycling/`, `/ups-recycling/`, `/network-equipment-recycling/`, `/mobile-phone-recycling/`, `/air-conditioner-recycling/`, `/sell-old-laptop/`, `/sell-old-computer/` |
| Money pages rebuilt from GSC data | `/recycling/`, `/battery-recycling/`, `/tv-recycling-kochi/`, `/sell-electronics/`, `/sell-old-mobile/`, `/marketplace/` — the six highest-clicking pages on the live site |
| Revenue-queue additions | `/ssd-destruction/`, `/server-data-erasure/`, `/mobile-data-wiping/`, `/chain-of-custody/` |
| Industries | `/industries/banks/`, `/startups/`, `/factories/`, `/clinics/`, `/schools/`, `/hospitals/`, `/it-companies/`, `/retail/`, `/government/` |
| Guides | `/best/` (how to vet a recycler), `/process/`, `/sustainability/`, `/donate-electronics/` |
| Districts (feasibility) | Wayanad, Kasaragod, Alappuzha, Pathanamthitta, Idukki, plus `/locations/infopark-kochi/` |
| EPR silo | `/epr/`, `/epr/e-waste-epr-registration/`, `/epr/e-waste-epr-compliance/` (each with `lastReviewed` + dated sources) |
| Legal | `/privacy/`, `/terms/`, plus a 404 |
| AI ops | chat widget site-wide, `/admin/leads/`, `/admin/leads/[id]/`, `/admin/approvals/`, `/admin/agents/`, `/admin/ops/` |
| Knowledge base | 13 published articles under `/wiki/{category}/{slug}/`, including the 15,000-impression recycling guide at its indexed URL |
| Blog | 9 articles under `/blog/{slug}/` + the `/blog/` index — every URL kept from the live site |
| Traffic locations | Kottayam, Kozhikode, Thrissur, Thiruvananthapuram, Palakkad, Kollam, Kakkanad, Aluva, Ernakulam South |
| Disposal guides | `/disposal/` + 19 item guides: old TV, CRT TV, CRT monitor, fridge, washing machine, air conditioner, microwave, small appliances, bulbs and tubes, laptop, mobile, printer, monitor, UPS battery, cables, router, desktop, server, hard drive |
| Zero-click targets | `/sell-old-tv/`, `/old-tv-scrap-value/`, `/battery-disposal/`, `/recycling-centres-near-me/`, `/epr/what-is-epr/` |
| Legacy-indexed pages | `/services/electronics-recycling-near-me/`, `/e-waste-scrap-prices-kochi/`, `/what-is-form-6/`, `/e-waste/` |

The 10 service pages and `/about/` + `/contact/` keep their **existing production copy** (imported from
the Astro repo), re-pointed at this site's components and routes. Everything else is new copy written
for this build.

---

## Full-stack layer

- **SQLite** via Node's built-in `node:sqlite` — no native build step, no gyp. Tables: `bookings`,
  `leads`, `messages`, `images`, `schedules`, `callbacks`, `events`, `route_overrides`.
- **API** — `POST /api/bookings/`, `POST /api/leads/`, `GET /api/health/`. Validation, phone/email
  checks, a hidden honeypot field and an in-memory rate limit per IP.
- **Booking form** — rendered on every service page by `PageTemplate.astro`, posts JSON, shows the
  reference number inline.
- **Admin** — `/admin/login/` (password → signed HttpOnly cookie, 8h), `/admin/` (bookings + enquiries
  with status workflow), `/admin/routes/` (toggle `indexable`, set `priority`, reset to registry
  default). Overrides are applied live to sitemaps, `content-index.json` and `llms.txt`.
- **Registry-driven surfaces** — `/sitemap-index.xml`, `/sitemaps/{core,services,locations,legal,wiki}.xml`,
  `/content-index.json`, `/llms.txt`, `/llms-full.txt` all read `src/data/routes.ts` + the wiki loader,
  so they cannot list a URL that is not built.

### API paths use a trailing slash

`trailingSlash: 'always'` applies to endpoints too, so a POST to `/api/bookings` would 301 (and many
clients downgrade a 301 POST to GET). All internal callers use `/api/bookings/`. Keep that convention
for new endpoints.

---

## AI ops: the lead funnel

Every enquiry — web chat, the pickup form, or an inbound WhatsApp message — becomes one **lead** with
one owner, one deadline and one next action. Nothing sits in an inbox waiting for someone to notice it.

### The crew, as software

The E-Kochi Crew org chart is modelled in `src/lib/agents.ts`. Ten roles own a state in the pipeline
and therefore carry an SLA and an escalation path; the rest are advisory or bench roles with no
pipeline dependency, because a role with no defined input is where work quietly stalls.

| Agent | Role | Owns | SLA |
|---|---|---|---|
| Ananya | Lead Generation Scout | opens the conversation, captures name | 5 min |
| Megha | Conversion Specialist | item list, area, data question | 30 min |
| Faizal | Quality Controller | completeness gate before scheduling | 30 min |
| Vishnu | Operations Coordinator | proposes the pickup slot | 60 min |
| Admin | (you) | approves or rejects every slot | 12 h |
| Sneha | Logistics Scout | zone check, slot window, confirmation | 2 h |
| Nandana | Compliance Guardian | destruction requirement, record after pickup | 8 h |
| Disha | Customer Care Lead | callbacks, complaints, missed pickups | 2 h |
| Rohit | Relationship Manager | chases quiet leads, reschedules | 4 h |
| Aditya | Risk & Security | spam, consent, PII | 15 min |
| Sarath | Technology Manager | sweep runs, stuck leads | — |

### States and transitions

```
new → qualifying → qualified → schedule_proposed → approved → scheduled → collected → closed_won
                    ↘ needs_info      ↘ escalated      ↘ reschedule_requested
                      unresponsive → callback_due        rejected
```

Every transition is validated (`canTransition`), written to `events`, and recomputes the owner and
the deadline from the state policy. Illegal transitions throw rather than corrupting the pipeline.

### The four guarantees

1. **No gap.** A lead cannot reach scheduling until name, phone, area, item list and consent are
   present — the Quality Controller gate (`canSchedule`). A message on a closed lead opens a callback
   instead of sitting unread.
2. **No loop.** A nudge is sent at most twice; the third sweep escalates to an admin. The sweep is
   idempotent — every action rewrites `next_action_at`, so running it twice cannot double-message
   anyone, and the escalation is logged exactly once.
3. **One owner.** `owner_agent` is derived from the state, never hand-set, so two people cannot both
   assume the other is handling it.
4. **Evidence.** `events` holds every action with agent, timestamp and reason. The lead detail page
   shows the transcript, the photos, the audit trail and the schedule in one place.

### What the chat actually captures

Name, WhatsApp number, area (plus browser geolocation if the customer taps the pin), item list with
counts, whether any device holds data, preferred date, consent, and any photos. Photos are stored
privately and served only to a signed-in admin.

### WhatsApp

Two paths, both real:

- **Handoff** — after the interview the widget offers a `wa.me` link pre-filled with the reference,
  name, area, items and date, so the conversation can continue in WhatsApp with the same facts.
- **Inbound webhook** — `POST /api/whatsapp/webhook/` accepts the Cloud API shape
  (`entry[].changes[].value.messages[]`) or a flat `{from, text}` test payload. A message from an
  unknown number opens a lead; a known number continues its conversation. `GET` on the same path
  answers the Cloud API verification handshake.

### Run the SLA sweep

```bash
# every 5 minutes
*/5 * * * * curl -s -X POST -H "x-sweep-token: $SWEEP_TOKEN" https://your-host/api/ops/sweep/
```

Or press the button on `/admin/ops/`.

### Honesty about "AI"

The conversation engine is **deterministic, not a language model**: a scripted interview with intent
detection and approved answers (`src/lib/chat.ts`). That is why it cannot invent a price, promise a
slot nobody approved, or forget a field. `src/lib/ai.ts` is the single seam where a model can be
added later, with `guardrails()` kept in the path. `/api/health/` reports `"model": "rules-only"` so
you can always tell which mode is live.

---

## Keyword matrix

`data/keyword-matrix.json` holds the 100-term / 50-cluster research matrix. `scripts/keyword-coverage.mjs`
maps every cluster to a route and writes `keyword-coverage.csv`.

```bash
npm run coverage        # rewrites data/keyword-coverage.json + output CSV
npm run query-map       # maps zero-click GSC queries to the page built for each
npm run coverage:check  # audits the build against GSC's "not indexed" reasons
```

Current state: **45 clusters covered by a live page, 5 blocked** because they ask for a certification
this business cannot evidence (ISO, NAID, green, hazardous-waste handling) or a service area it does
not serve (South India). Blocked is a decision, not an oversight — `/best/` explains to buyers what to
ask for instead of claiming it.

---

## Content decisions worth knowing

**The wiki was mostly empty.** Of the 243 files in the WIKI.EWASTE project, 233 are unfilled
templates — text like `**Definition**: [Complete definition of Academic Institution…]`, or under 300
words. The loader (`src/lib/wiki.ts`) publishes only files with no bracketed placeholder and 300+
words: **9 articles**. The other 233 stay in `content/wiki/`, are excluded from every sitemap, and are
counted on `/admin/routes/` so they can be written and re-enabled one at a time. If you expected 85
articles, that expectation came from counting files rather than reading them.

**Certification and rating claims are a switch, not a copy-paste.** `src/data/trust.ts` holds the
verified certifications, stats and rating; `TrustStrip.astro` renders exactly what is listed there and
nothing when the lists are empty. The reference design asserts ISO 14001, ISO 9001, CPCB, R2 and a
4.9/5 rating — add them there only when the certificates can be produced.

**Hero and banner.** Every page opens with a hero: headline, lede, four factual points, two CTAs and
a photograph of the yard, the truck and the team. The image ships as a `<picture>` with WebP plus
600/900/1600px JPEGs, explicit width/height (no layout shift), `fetchpriority="high"` and a preload in
the head. A four-item banner strip sits under it. Nothing in the hero asserts a certification, a
rating or a client — the photograph is cropped to remove the claims baked into the reference artwork.

**Page blocks.** Service pages carry a step-by-step sequence, a "what affects the price" table, an
accept / do-not-accept split, a comparison table and three worked situations — all from
`src/data/expanded.ts`, so a page file stays short. Twelve pages have specific content; a child page
inherits its nearest parent's blocks rather than repeating a generic set.

**Community content.** Every page carries a "Questions people ask us" block (page-specific where
written, otherwise a shared set drawn from how collection actually works), a "Share your question"
form that writes to `questions` as *pending*, an "Answered for other customers" list that stays empty
until something is approved in `/admin/questions/`, and "Notes from the team" labelled as team notes.
No invented names, dates or ratings.

**Theme.** Dark is the default, light is the alternate, both driven by one token block in
`Layout.astro` and a 44px header toggle that remembers the choice in `localStorage`. A no-flash
bootstrap sets `data-theme` before first paint, and `theme-color` follows the scheme. Contrast
verified: every dark-mode pair clears WCAG AA body text (19.3:1 for text on background, 14.9:1 for
brand on background); in light mode `#00a54a` is used for accents only because white on it is 3.2:1 —
anything carrying text uses `#027a38` (5.5:1).

**Structured-data pass.** One JSON-LD `@graph` per page (verified: 143 pages, 143 blocks, 0 invalid,
0 pages with a visible FAQ but no `FAQPage`). Hub pages carry `ItemList`; `/blog/` carries `Blog`;
`CollectionPage` on the service and disposal indexes. Every page declares `hreflang="en-IN"` and
`x-default`. FAQ questions are real `<h3>` headings inside native `<details>`, so the question is both
visible and parseable.

**UI/UX pass.** Touch targets are 44px minimum on controls, nav and CTAs; form inputs are 16px so
iOS does not zoom on focus; long URLs and serials wrap instead of widening the page; headings balance
across two lines; reduced-motion is respected; FAQ uses native `<details>`; `speakable` covers the
takeaway list; the `LocalBusiness` node declares `knowsAbout`.

**One entity per page.** Site-level nodes (`LocalBusiness`, `WebSite`) are emitted once by `Seo.astro`
with stable `@id`s; pages that declare their own are filtered out, and `Breadcrumbs` no longer emits a
second `BreadcrumbList`. Verified: exactly one of each per page.

**No fabricated structured data.** The blueprint's sample `@graph` includes
`aggregateRating: { ratingValue: 4.8, ratingCount: 125 }` and a `hasCredential` node. Neither is
emitted: this business has no rating feed wired up, and `src/data/site.ts` documents a policy of
"available-on-request-without-structured-claim" for certifications. Add them only when the
certificates and reviews exist.

**No `@astrojs/sitemap`.** The blueprint asks for the integration; this build generates sitemaps from
the route registry instead (the pattern the production repo already uses), because the integration
cannot exclude admin overrides or include wiki articles that are gated at build time. Output is the
same shape: `/sitemap-index.xml` → five per-group sitemaps.

**Trailing slash** is `always`, matching canonicals, internal links and the sitemap.

---

## Checks run before delivery

- `npm run build` — 143 pages prerendered, server bundle built.
- `npm run smoke` — **47/47**: pages 200, one h1, `@graph` JSON-LD, service schema + breadcrumbs,
  booking created (201) and visible in admin, validation 422, honeypot 400, admin auth 303 flow,
  wrong password rejected, sitemap override removes and restores a URL, `llms.txt`, `content-index.json`.
- `npm run funnel` — **34/34**: chat interview end to end, lead queued for approval, photo upload
  (and 401 without a session), admin approval moves the lead, WhatsApp flat + Cloud API payloads,
  sweep auth, nudge → nudge → escalate, idempotency, single escalation event.
- `npm run qa` — 143 pages, 143 unique titles, 143 unique descriptions, self-referencing canonicals,
  parseable `@graph` with a `LocalBusiness` node on every page, **0 broken internal links**.

---

## Layout

```
src/
  components/     Seo, Layout-level UI, PageTemplate, BookingForm, Footer/Header, Faq…
  data/           site.ts (business facts), routes.ts (the registry), seoOverrides.ts
  layouts/        Layout.astro (public), AdminLayout.astro
  lib/            db.ts, ops.ts (state machine), agents.ts (crew), chat.ts (interview), wiki.ts (wiki + blog loaders),
                  ai.ts (model seam), auth.ts, validate.ts, wiki.ts, registry.ts, links.ts
  pages/          all routes; api/ and admin/ are server-rendered (prerender = false)
content/wiki/     243 source files, 9 publishable
scripts/          smoke.mjs, qa.mjs, seed.mjs
```
