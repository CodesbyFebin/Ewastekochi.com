# Canonical Decisions — ewastekochi.com

## 1. Canonical host: non-www

**Decision:** `https://ewastekochi.com` (without www)

**Why:**
- Live sitemap uses non-www
- Google Business Profile uses non-www
- Shorter URLs are cleaner

**Implementation:**
- `site.ts`: `SITE_URL = "https://ewastekochi.com"`
- `astro.config.mjs`: `site: "https://ewastekochi.com"`
- `middleware.ts`: 308 redirect `www.ewastekochi.com` → `ewastekochi.com`
- DNS: A record for `@` (apex), CNAME or A for `www` (both resolve, middleware handles redirect)
- GSC: Preferred domain = non-www

**WordPress live site:**
- In Yoast/RankMath: set canonical to non-www
- `.htaccess`: `RewriteEngine on` + `RewriteCond %{HTTP_HOST} ^www\.ewastekochi\.com [NC]` + `RewriteRule ^(.*)$ https://ewastekochi.com/$1 [L,R=301]`

---

## 2. Matrix pages: CONSOLIDATE

**Decision:** Remove location × service matrix pages. Keep location hubs + service pages.

**Why:**
- ~720 matrix pages (30 locations × 24 services) with templated content
- Google flags as duplicate content
- Dilutes crawl budget across thin pages
- Consolidation concentrates authority on ~200 quality pages

**What stays:**
- `/locations/kochi/` — location hub (lists all services available there)
- `/battery-recycling-kochi/` — service page (mentions all locations served)

**What gets removed (301 redirected):**
- `/locations/aluva/battery-recycling-kochi/` → `/battery-recycling-kochi/?location=aluva`
- `/locations/kakkanad/hard-drive-destruction-kochi/` → `/hard-drive-destruction-kochi/?location=kakkanad`
- All 720 matrix pages follow this pattern

**Redirect map:**
```
/locations/{location}/{service}/ → /{service}/?location={location}
```

**Result:** ~1,600 URLs → ~200 URLs

---

## 3. Blog URL: /blog/ (singular)

**Decision:** `/blog/` (singular)

**Why:**
- Standard convention
- Astro repo already uses singular
- Shorter

**Implementation:**
- Middleware: 301 redirect `/blogs/*` → `/blog/*`
- Update all internal links from `/blogs/` to `/blog/`
- Update sitemap to only include `/blog/` URLs

---

## Sitemap priority tiers

| Tier | Priority | Changefreq | Example |
|------|----------|------------|---------|
| 1 | 1.0 | weekly | `/` (homepage) |
| 2 | 0.9 | monthly | `/services/`, `/itad/`, `/corporate/` |
| 3 | 0.8 | monthly | `/battery-recycling-kochi/`, `/laptop-recycling/` |
| 4 | 0.8 | monthly | `/locations/kochi/`, `/locations/kakkanad/` |
| 5 | 0.7 | weekly | `/blog/` (hub) |
| 6 | 0.6 | monthly | `/blog/complete-guide-ewaste-recycling-kochi/` |
| 7 | 0.6 | monthly | `/faq/`, `/about/`, `/contact/` |
| 8 | 0.3 | yearly | `/privacy-policy/`, `/terms/` |

---

## Sitemap structure (split)

```
/sitemap-index.xml          ← sitemap of sitemaps
  /sitemap-core.xml         ← homepage, about, contact, FAQ, process (~15 URLs)
  /sitemap-services.xml     ← all service pages (~60 URLs)
  /sitemap-locations.xml    ← location hub pages only (~30 URLs)
  /sitemap-blog.xml         ← blog articles (~50 URLs)
  /sitemap-legal.xml        ← privacy, terms (~5 URLs)
```

**No matrix sitemap** — matrix pages are 301 redirected, not in sitemap.

---

## WordPress → Astro migration notes

If migrating from WordPress to Astro:
1. Map WP URLs to Astro routes
2. Create 301 redirect map (1,173 URLs per your README)
3. Import blog content as markdown
4. Set up the sitemap-index.xml in Astro
5. Update GSC with new sitemap URL

If staying on WordPress:
1. Apply the canonical decisions in Yoast/RankMath
2. Add redirect rules in .htaccess
3. Split sitemap via Yoast settings
4. Add `noindex` to matrix pages or 301 them
