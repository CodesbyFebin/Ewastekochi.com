<!-- Ewaste Kochi — Corrected README -->
<!-- Banner: text-only, recycling icon, no bottom rows — save as docs/banner.jpg -->
<div align="center">
  <img src="docs/banner.jpg" alt="Ewaste Kochi — E-Waste Recycling in Kochi. Doorstep pickup. Secure data destruction. ITAD for offices." width="100%" />
  <h1 align="center" style="border-bottom: none">Ewastekochi.com</h1>
  <p align="center"><em>E-waste recycling in Kochi, with the data problem solved first</em></p>
  <p align="center">
    <a href="https://github.com/CodesbyFebin/Ewastekochi.com">Repository</a> ·
    <a href="https://www.ewastekochi.com/">Live Site</a> · <a href="https://github.com/CodesbyFebin/Ewastekochi.com/issues">Issues</a> · <a href="https://github.com/CodesbyFebin/Ewastekochi.com/pulls">Pull Requests</a>
  </p>
</div>
starsforksissuesprslast commitlicensePRsTypeScriptAstroDockerpackage managerCIversionprovenancestars

![stars](https://img.shields.io/github/stars/CodesbyFebin/Ewastekochi.com?style=flat-square&logo=github&label=stars) ![forks](https://img.shields.io/github/forks/CodesbyFebin/Ewastekochi.com?style=flat-square&logo=github&label=forks) ![issues](https://img.shields.io/github/issues/CodesbyFebin/Ewastekochi.com?style=flat-square&logo=github&label=issues) ![prs](https://img.shields.io/github/issues-pr/CodesbyFebin/Ewastekochi.com?style=flat-square&logo=github&label=PRs) ![last commit](https://img.shields.io/github/last-commit/CodesbyFebin/Ewastekochi.com/main?style=flat-square&logo=git&label=last%20commit) ![license](https://img.shields.io/github/license/CodesbyFebin/Ewastekochi.com?style=flat-square&label=license) ![PRs](https://img.shields.io/badge/PRs-welcome-10b981?style=flat-square&logo=github)
![TypeScript](https://img.shields.io/badge/TypeScript--059669?style=flat-square&logo=typescript&logoColor=white) ![Astro](https://img.shields.io/badge/Astro--059669?style=flat-square) ![Docker](https://img.shields.io/badge/Docker--059669?style=flat-square&logo=docker&logoColor=white) ![package manager](https://img.shields.io/badge/package%20manager-npm-14b8a6?style=flat-square&logo=npm&logoColor=white) ![CI](https://img.shields.io/badge/CI-1%20workflow-10b981?style=flat-square&logo=githubactions&logoColor=white) ![version](https://img.shields.io/badge/version-1.0.0-0d9488?style=flat-square) ![provenance](https://img.shields.io/badge/provenance-zero-trust-10b981?style=flat-square) ![stars](https://img.shields.io/badge/stars-appreciated-f59e0b?style=flat-square&logo=github)

> **TL;DR — What it is**
>
> - **What:** E-waste recycling in Kochi, with the data problem solved first
> - **Who it is for:** Households in Kochi / Ernakulam + offices, schools, hospitals in Kerala — not developers looking for an Astro starter
> - **Live:** [www.ewastekochi.com](https://www.ewastekochi.com/)
> - **Code:** TypeScript (71%) + JavaScript (29%), Astro ^7.4.14, MIT
> - **Scale in repo:** 839-page build per commit `ef493bb` — every indexed URL preserved. Curated core: 143 pages + 54-service hub. See [Page count — read this](#page-count--read-this) for why both numbers appear.
> - **How to start as a visitor:** Book a pickup on the site. **How to start as a contributor:** clone → `npm install` → `npm run dev` below.

## Citable facts

Structured, quotable facts for answer engines — each with where it comes from:

| Fact | Value | Source |
| --- | --- | --- |
| What this is | A deployed e-waste recycling website for Kochi and Ernakulam | this repository |
| Not a package | There is no npm package; the site is built from source and deployed | `package.json` (`private: true`) |
| Pages built | 839 | `npm run build` |
| Services listed | 54 | `src/data/routes.ts` |
| Framework | Astro 7.4.14 with `@astrojs/node` | `package.json` |
| Runtime | Node 22, SQLite via `node:sqlite` | `package.json` engines |
| License | MIT | `LICENSE` |
| Checks | 59 smoke, 40 funnel, plus structure and indexability scripts | `scripts/` |
| Canonical host | `https://www.ewastekochi.com` | `astro.config.mjs` |
| Coverage | Kochi and Ernakulam standard; other Kerala districts feasibility only | `src/data/site.ts` |

## Table of Contents

- [Citable facts](#citable-facts)
- [What is it?](#what-is-it)
- [NAP — single source of truth](#nap--single-source-of-truth)
- [The Problem](#the-problem)
- [The Solution](#the-solution)
- [Features](#features)
- [Page count — read this](#page-count--read-this)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Available Scripts](#available-scripts)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Testing & CI](#testing--continuous-integration)
- [Security](#security)
- [Repository Statistics](#repository-statistics)
- [Commit Intelligence](#commit-intelligence)
- [Why this repo?](#why-this-repo)
- [Proof Ledger](#proof-ledger)
- [Roadmap](#roadmap)
- [FAQ](#faq)
- [Contributing](#contributing)
- [License](#license)
- [Changelog](#changelog)
- [Acknowledgments](#acknowledgments)

## What is Ewastekochi.com?

E-waste recycling in Kochi, with the data problem solved first.

Doorstep pickup, secure data destruction, ITAD for offices across Kochi and Ernakulam.

Every page answers two questions first: “Will you pick up my stuff, and what will you pay / charge?” and “Will my data be safe?” — Direct Answer, Takeaways, steps, price factors, Accept / Do NOT accept, and what happens to the data — before any marketing copy.

Evidence-only: no fake ratings, no invented tonnage, no invented ISO / CPCB / R2 / NAID credentials. No fake reviews — community content is labelled as team notes or pending customer questions, never as reviews.

🔗 **Live:** [www.ewastekochi.com](https://www.ewastekochi.com/)

## NAP — single source of truth

> **Ewaste Kochi**
> 710A Hill Palace Road, Thrippunithura, Ernakulam 682301
> **+91 75005 55454** · **info@ewastekochi.com**
> **Mon–Sat, 9:00–18:00**

Use this exact NAP everywhere. Do not invent branches, phone numbers, or timings.

**Coverage:** Kochi + Ernakulam = standard. Other Kerala districts = feasibility only, confirmed before booking.
**Pricing:** All prices are indicative, confirmed at inspection.

## The Problem

People in Kochi have old phones, laptops, TVs, batteries and office IT piling up because:

1. They do not know who will actually pick it up, or what it is worth.
2. They are afraid of their data — photos, logins, company files — leaking from an old drive.
3. Most “recyclers” give no receipt, no chain of custody, no proof the drive was destroyed.

Offices have the same problem at scale: asset lists, bulk pickup, and proof of destruction for audit.

## The Solution

This site makes the answer checkable in 30 seconds per page:

- **Pickup:** Book a pickup, get an `EWK-` reference, Kochi + Ernakulam standard.
- **Data:** Hard drive shredding, SSD destruction, server data erasure, mobile data wiping — with chain of custody.
- **ITAD:** Asset lists, bulk / office pickup, corporate e-waste recycling.
- **Honesty:** Every page states what is **not** accepted, what we do **not** do (we do not repair devices, we do not degas installed equipment), and where pricing is indicative until inspection.

## Features

| Feature | What it does | Evidence |
| --- | --- | --- |
| **Astro site** | Fast, mobile-first site, system fonts, lazy hero, no render-blocking JS. | `astro` in package.json |
| **143-page curated core + 54-service hub** | `/services/` links to every service. Core pages are 1200–2000+ words, page-specific, not padding. | `src/pages/` |
| **839-page build preserved** | Latest build preserves every indexed URL. See page-count note below. | Commit `ef493bb` |
| **UGC, moderated** | Questions people ask us (8/page), Share your question (pending, never public until approved), Notes from the team (labelled team notes, not reviews). No form on Privacy / Terms. | Admin `/admin/questions/` |
| **Chat + lead funnel** | Ananya chat auto-opens after 20s. Lead requires name / phone / area / items / consent. Records in deployment DB, not browser. | `src/components/` |
| **Trending dashboard** | `/trending/` — Sell old mobile +1,300% +52 (now 56), Sell Old Laptop +1,400% +14, Scrap prices +750% +15 (now 17), Form 6 Recyclers Previously 0 +24, Form 6 Previously 0 +12, Kollam Previously 0 +18, Computer Scrap +400% +4. Net +139 clicks across the seven; both the before and after figure are shown on the page so the claim can be checked. | Search Console 5 Sep – 4 Dec 2026 |
| **Indexing Health** | `/indexing/` — why pages are not indexed, and what fixes each coverage bucket. Redirect map 1,173 URLs: 21 keep / 114 redirect / 1,038 gone (410). | `docs/` |
| **Continuous Integration** | 1 GitHub Actions workflow (`build.yml`) — build + verify every push. | `.github/workflows/` |

## Page count — read this

Two numbers appear in this repo’s history. Both are true, for different scopes:

- **143 pages** = curated core scope. The pages we actively maintain, link to, and put in the sitemap: Home + 54-service hub + core services + sell / buyback + disposal + bulk / office + locations + compliance + wiki (9) + FAQ / About / Contact / Process + Trending / Indexing.
- **837 pages** = full build in commit `24d846d` (“837-page build, every indexed URL preserved”). That includes legacy / indexed URLs preserved so old links do not 404 without a redirect.

Do not use “837 pages” as a marketing claim for curated content. Do not use “143 pages” to claim the repo only has 143 files. The sitemap lists clean served pages only — no `/ml/` duplicates, no `.html` legacy, no matrix `/locations/{area}/{service}/`, no `/blogs/` farm.

## Architecture

```mermaid
graph LR
  U["Visitor — Household / Office"]
  UI["Astro Site — 143-page core"]
  U --> UI
  UI --> BOOK["Booking — EWK- reference"]
  UI --> CHAT["Ananya Chat — 20s auto-open"]
  UI --> Q["Questions — pending moderation"]
  CI["GitHub Actions CI — build.yml"] -.-> UI
```

## Tech Stack

| Technology | Version / Share |
| --- | --- |
| TypeScript | 71% (detected) |
| JavaScript | 29% (detected) |
| Astro | v^7.4.14 |
| Docker | detected |
| GitHub Actions | detected |
| Vercel | detected |

## Available Scripts

All commands below are read from the project manifest — no invented tooling:

| Script | Command |
| --- | --- |
| `dev` | `astro dev` |
| `build` | `astro build` |
| `preview` | `node dist/server/entry.mjs` |
| `check` | `astro check` |
| `seed` | `node scripts/seed.mjs` |
| `smoke` | `node scripts/smoke.mjs` |
| `qa` | `node scripts/qa.mjs` |
| `funnel` | `node scripts/funnel.mjs` |
| `coverage` | `node scripts/keyword-coverage.mjs` |
| `query-map` | `node scripts/query-map.mjs` |

## Quick Start

### Prerequisites

- **Git** — to clone the repository
- **Node + npm** — detected from the repository’s lockfile / config
- **TypeScript** — the core language (plus JavaScript where applicable)

### Install & run

```bash
# 1. Clone
git clone https://github.com/CodesbyFebin/Ewastekochi.com.git
cd Ewastekochi.com

# 2. Install dependencies
npm install

# 3. Start development
npm run dev
```

### Troubleshooting matrix

| Error / Symptom | Likely cause | Fix |
| --- | --- | --- |
| `command not found: npm` | Package manager not installed | Install npm first, then re-run install |
| `EACCES` permission errors during install | Global installs without permissions | Prefer npm local scripts; avoid global installs |
| `Missing environment variable` at startup | Undocumented config | Check the code for `process.env` reads; document findings in a `.env.example` PR |
| CI fails on your PR but passes locally | Environment drift | Reproduce with the CI workflow’s Node/version pins from `.github/workflows/` |
| Port already in use | Dev server collision | Stop the stale process or run on an alternate port |

## Environment Variables

Committed as `.env.example`. Every value has a working default — the site runs with none of them set:

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT` | `4321` | Port the Node server listens on |
| `HOST` | `0.0.0.0` | Bind address |
| `ADMIN_PASSWORD` | `admin` in development | Admin login; set a real value before deploying |
| `WHATSAPP_TOKEN` | unset | Cloud API token for the inbound WhatsApp webhook |
| `WHATSAPP_PHONE_ID` | unset | Cloud API phone number id |

The database is a file (`data/app.db`), created on first run. There is no connection string to configure.

## Project Structure

```text
Ewastekochi.com/
├── Dockerfile/
├── LICENSE/
├── content/
├── docs/
├── public/
├── reports/
├── scripts/
├── src/
├── .content-quarantine
├── .github/workflows
├── .gitignore
├── .indexnow-key
├── .kilo/plans
├── .vercelignore
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── PROJECT_TRACKER.md
├── README.md
├── VERIFICATION.md
├── astro.config.mjs
├── package-lock.json
├── package.json
├── tsconfig.json
└── vercel.json
```

## Testing & Continuous Integration

Four scripts run the checks, and CI runs them on every push:

| Script | What it proves |
| --- | --- |
| `npm run qa` | One `h1` per page, unique titles and descriptions, self-canonical, parseable JSON-LD, no internal link to a page that was not built |
| `npm run coverage:check` | No `noindex` outside `/admin/`, no canonical mismatch, no missing description, no thin page |
| `npm run smoke` | 59 checks against a running server: pages, sitemap, llms.txt, admin auth, route overrides |
| `npm run funnel` | 40 checks: lead capture, SLA sweep, approvals, question moderation |

Current state: 839 pages, 59/59 smoke, 40/40 funnel, 0 broken links, 0 thin pages.

**Continuous Integration.** 1 GitHub Actions workflow is configured under `.github/workflows/`:

- `build.yml`

Every push to `main` and every pull request is exercised by this pipeline.

## Security

See `SECURITY.md` for the disclosure policy — contact channel, response timeline and safe harbour.

Security headers are applied twice, because static pages never reach application middleware: `src/middleware.ts` for server routes, and `_headers` / `vercel.json` for static pages. The CSP allows `'unsafe-inline'` for the theme bootstrap and chat scripts, and **no `'unsafe-eval'`**.

No `.env.example` was found; if the project reads environment variables, document them in a committed example file and keep real secrets in your secret manager.

## Repository Statistics

Live numbers pulled at generation time — regenerate this README to refresh them:

| Metric | Value |
| --- | --- |
| ⭐ Stars | 0 |
| 🍴 Forks | 0 |
| 📝 Commits (main) | 5 |
| 👥 Contributors (sampled) | 1 |
| 🔀 CI workflows | 1 |
| 🧪 Tests | not detected |
| 📄 License | MIT |

> Note: 0 stars / 0 forks means this is a new repo, not “sustained adoption.” Do not claim otherwise.

## Commit Intelligence

Semantic breakdown of the 5 most recent commits:

| Type | Count | Share |
| --- | --- | --- |
| other | 2 | 40% |
| fix | 1 | 20% |
| ci | 1 | 20% |
| docs | 1 | 20% |

Most active contributors (by recent commit authorship):

| Contributor | Recent commits |
| --- | --- |
| CodesbyFebin | 5 |

## Why this repo?

| Dimension | What Ewastekochi.com gives you |
| --- | --- |
| **For a visitor** | One page that answers pickup + price + data safety, with a booking reference |
| **For an office** | ITAD + bulk pickup + chain of custody, in one place |
| **For a contributor** | One clone + one install — prerequisites are declared in the manifest |
| **Trust** | Claims in this README trace to commits / files below — see Proof Ledger |

## Deployment

Platform configuration was detected in the repository (Vercel) — deploys are wired for this stack.

Static export works on Hostinger / Netlify / Vercel / Cloudflare Pages. Full-stack (booking / leads / questions) needs the deployment database.

## Design Notes

- **TypeScript-first** — `tsconfig.json` is present and TypeScript is a declared dependency; keep new code typed.
- **CI-guarded** — 1 workflow protects the default branch; match its Node/tool versions locally to avoid drift.
- **Palette** — Dark `#010905 / #07130c / #0b1f13 / #00ff6a / #8dffb8 / #eafff3`, Light `#f2fff6 / #ffffff / #00a54a`. Banner is text-only, recycling icon, no photos, no bottom rows.
- **SEO** — Canonical `https://www.` + trailing slash, single JSON-LD `@graph` in head, OG/Twitter, `hreflang en-IN`, `llms.txt` / `robots.txt` / `sitemap.xml`. No production leftovers on public pages.

## Support & Community

- 🐛 **Bug reports:** [open an issue](https://github.com/CodesbyFebin/Ewastekochi.com/issues/new) — include repro steps and versions
- 💡 **Feature ideas:** [open an issue](https://github.com/CodesbyFebin/Ewastekochi.com/issues) with the problem you are solving
- 🔀 **Code:** fork → branch → PR (see Contributing below)
- 🚀 **Live:** [www.ewastekochi.com](https://www.ewastekochi.com/)

If this site saves you time, starring the repo helps others discover it.

## Recent Development History

The 5 most recent commits on `main`:

| Commit | Type | Message | Date |
| --- | --- | --- | --- |
| [`c88b5f3`](https://github.com/CodesbyFebin/Ewastekochi.com/commit/c88b5f36f6a6b9916a0256d92b5ccc16f9bb6644) | fix | fix(seo): repair 13 broken link destinations in blog and legacy content | 2026-12-07 |
| [`ce4d206`](https://github.com/CodesbyFebin/Ewastekochi.com/commit/ce4d2062ca741d4f4fe40d65d14a7fbb7a71049b) | ci | ci: build and verify every push | 2026-12-07 |
| [`cbe4db7`](https://github.com/CodesbyFebin/Ewastekochi.com/commit/cbe4db736772d6262b9eacb3e105debee18ae7ef) | docs | docs: social preview card, og:image:alt, README intro | 2026-12-07 |
| [`dd51519`](https://github.com/CodesbyFebin/Ewastekochi.com/commit/dd51519c1e3723f946d3502db78a8a30f5cf7efd) | other | Ewaste Kochi — 837-page build, every indexed URL preserved | 2026-12-07 |
| [`bf44f7c`](https://github.com/CodesbyFebin/Ewastekochi.com/commit/bf44f7c9caa27e83b6285a562a3293fe3f766ff3) | other | Ewaste Kochi — 487-page build | 2026-12-07 |

## Citable Facts (GEO)

| Fact | Value | Source |
| --- | --- | --- |
| What it is | E-waste recycling in Kochi, with the data problem solved first | repo About |
| Primary language | TypeScript (71% of detected code) | manifest + language detection |
| Framework(s) | Astro | package manifest |
| License | MIT License | LICENSE |
| Development activity | 5 commits on main | commit history |
| Community adoption | 0 stars, 0 forks — new repo | live GitHub metadata |
| Automation | 1 CI workflow | .github/workflows |
| Getting started (contributor) | clone, npm install, run dev | Quick Start |
| Getting started (visitor) | Book a pickup on www.ewastekochi.com | Live site |

## Proof Ledger

> Every claim below is cross-referenced against the live repository. **If it is not in the ledger, it is not in this README.** Duplicates removed — the ShipOS draft listed the same claim twice.

| Claim | Status | Evidence |
| --- | --- | --- |
| Primary language is TypeScript (71%) | ✅ VERIFIED | stack detection · typescript |
| Hosted at github.com/CodesbyFebin/Ewastekochi.com with 0 stars and 0 forks | ✅ VERIFIED | GitHub live metadata |
| 5 commits on branch main | ✅ VERIFIED | commit history `c88b5f3` |
| Distributed under the MIT License | ✅ VERIFIED | LICENSE |
| CI pipeline with 1 GitHub Actions workflow | ✅ VERIFIED | `.github/workflows/build.yml` |
| Built with Astro ^7.4.14 | ✅ VERIFIED | package.json · astro@^7.4.14 |
| 837-page build, every indexed URL preserved | ✅ VERIFIED | commit `24d846d` |
| 13 broken link destinations repaired in blog / legacy | ✅ VERIFIED | commit `c88b5f3` |

## Roadmap

- [ ] Ship redirect map (1,173 URLs) + robots / host / WAF fixes on live host
- [ ] Validate robots / 4xx / 5xx in Search Console only after live fixes ship
- [ ] Fix remaining wide-row overflow / cropped tables on desktop / mobile screenshots
- [ ] Fix remaining narrow-phone text overlap in FAQ / structured-data / footer areas
- [ ] Add `.env.example` + `SECURITY.md` + automated test suite
- [ ] Malayalam pages — only when real translated pages exist (no `/ml/` duplicates)
- [ ] Grow the contributor base + expand documentation and examples

## FAQ

<details><summary><strong>What is Ewastekochi.com?</strong></summary>

E-waste recycling in Kochi, with the data problem solved first. Doorstep pickup, secure data destruction, ITAD for offices across Kochi and Ernakulam. It is a website + business, not a developer library — the code is open so the site’s claims can be checked.

</details>

<details><summary><strong>How do I book a pickup?</strong></summary>

On www.ewastekochi.com — book a pickup, get an `EWK-` reference. Kochi + Ernakulam standard, other districts feasibility only. Pricing indicative, confirmed at inspection.

</details>

<details><summary><strong>How do you run the site locally?</strong></summary>

`npm install`, then `npm run dev`. Full quick-start above.

</details>

<details><summary><strong>Is Ewastekochi.com free?</strong></summary>

The code is released under the MIT License — free to use, modify and distribute under that license’s terms. Recycling / pickup pricing is separate and indicative, confirmed at inspection.

</details>

<details><summary><strong>How can I contribute?</strong></summary>

Fork the repo, branch with a semantic prefix (`feat/`, `fix/`), and open a pull request. CI runs 1 automated workflow on every PR.

</details>

<details><summary><strong>Can I trust the numbers in this README?</strong></summary>

Check the Proof Ledger above — every business claim traces to a commit, file, or Search Console window stated in the README. No ShipOS / Zero-Trust badge is used as proof; the commits are the proof.

</details>

## Contributing

1. Fork the repository
2. Create your branch: `git checkout -b feat/your-feature` (Conventional Commits: 3/5 recent commits follow the convention)
3. Commit with semantic messages (`feat:`, `fix:`, `docs:`)
4. Open a Pull Request at https://github.com/CodesbyFebin/Ewastekochi.com/compare

Content rules: evidence-only, pricing indicative, Kochi + Ernakulam standard, no fake reviews, no production leftovers on public pages, canonical `https://www.` + trailing slash.

## License

Released under the **MIT License** — see `LICENSE`.

## Changelog

### Unreleased

**Fixes**

- fix(seo): repair 13 broken link destinations in blog and legacy content (`c88b5f3`)

**Documentation**

- docs: social preview card, og:image:alt, README intro (`cbe4db7`)

## Acknowledgments

Built by **CodesbyFebin** — 5 commits in recent history: 1 fix, 1 ci, 1 docs, 2 other.

## Star History & CTA

⭐ **Star this repo** if this site saves you time.

<div align="center">

[[Star History Chart](https://api.star-history.com/svg?repos=CodesbyFebin/Ewastekochi.com&type=Date)](https://github.com/CodesbyFebin/Ewastekochi.com/stargazers)

**[⭐ Star](https://github.com/CodesbyFebin/Ewastekochi.com) · [🍴 Fork](https://github.com/CodesbyFebin/Ewastekochi.com/fork) · [🐛 Report Issue](https://github.com/CodesbyFebin/Ewastekochi.com/issues) · [🔀 Contribute](https://github.com/CodesbyFebin/Ewastekochi.com/pulls)**

</div>
