// Static QA over the built output: one h1 per page, unique titles and
// descriptions, self-referencing canonicals, parseable JSON-LD @graph, and no
// internal links pointing at pages that were not built.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = existsSync("dist/index.html") ? "dist" : "dist/client";
const pages = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (entry === "index.html") pages.push(full);
  }
}
walk(ROOT);

const issues = [];
const titles = new Map();
const descriptions = new Map();
const html = new Map();

for (const file of pages) {
  const rel = "/" + relative(ROOT, file).replace(/index\.html$/, "");
  const body = readFileSync(file, "utf8");
  html.set(rel, body);

  const h1s = body.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) issues.push(`${rel}: ${h1s.length} h1 elements`);

  const title = body.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  if (!title) issues.push(`${rel}: missing title`);
  else if (titles.has(title)) issues.push(`${rel}: duplicate title (also ${titles.get(title)})`);
  else titles.set(title, rel);

  const desc = body.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!desc) issues.push(`${rel}: missing meta description`);
  else if (descriptions.has(desc)) issues.push(`${rel}: duplicate description (also ${descriptions.get(desc)})`);
  else descriptions.set(desc, rel);

  const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) issues.push(`${rel}: missing canonical`);
  else if (new URL(canonical).pathname !== rel) issues.push(`${rel}: canonical points at ${new URL(canonical).pathname}`);

  const ld = body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!ld) issues.push(`${rel}: no JSON-LD`);
  else {
    try {
      const parsed = JSON.parse(ld[1]);
      if (!Array.isArray(parsed["@graph"])) issues.push(`${rel}: JSON-LD has no @graph`);
      else if (!parsed["@graph"].some((node) => node["@type"] === "LocalBusiness")) {
        issues.push(`${rel}: @graph missing LocalBusiness node`);
      }
    } catch (error) {
      issues.push(`${rel}: JSON-LD does not parse (${error.message})`);
    }
  }

  if (/undefined|\[object Object\]/.test(body)) issues.push(`${rel}: contains undefined/[object Object]`);
}

// Broken internal links.
const broken = new Map();
for (const [rel, body] of html) {
  for (const match of body.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = match[1];
    if (href.startsWith("/_astro/") || href.startsWith("/api/") || href === "/") continue;
    if (["/llms.txt", "/llms-full.txt", "/content-index.json", "/sitemap-index.xml"].includes(href)) continue;
    if (href.startsWith("/sitemaps/")) continue;
    const candidate = join(ROOT, href.replace(/^\//, ""));
    const ok = existsSync(join(candidate, "index.html")) || existsSync(candidate);
    if (!ok) broken.set(href, [...(broken.get(href) ?? []), rel]);
  }
}

console.log(`pages checked: ${pages.length}`);
console.log(`unique titles: ${titles.size} | unique descriptions: ${descriptions.size}`);
if (broken.size) {
  console.log(`\nbroken internal links (${broken.size}):`);
  for (const [href, from] of [...broken].sort()) {
    console.log(`  ${href}  ← ${from.slice(0, 4).join(", ")}${from.length > 4 ? " …" : ""}`);
  }
}
if (issues.length) {
  console.log(`\nissues (${issues.length}):`);
  for (const issue of issues.slice(0, 40)) console.log("  " + issue);
} else {
  console.log("\nno structural issues found");
}
process.exitCode = issues.length || broken.size ? 1 : 0;
