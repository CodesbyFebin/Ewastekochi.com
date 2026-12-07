// Audits the built output against the reasons Google gives for not indexing.
// Run after `astro build`: node scripts/coverage-check.mjs
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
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

const rows = pages.map((file) => {
  const path = "/" + relative(ROOT, file).replace(/index\.html$/, "");
  const html = readFileSync(file, "utf8");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "";
  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? "";
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? "";
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  const words = (html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return { path, canonical: canonical ? new URL(canonical).pathname : "", robots, title, desc, words };
});

const noindex = rows.filter((r) => /noindex/.test(r.robots));
const canonicalMismatch = rows.filter((r) => r.canonical && r.canonical !== r.path);
const thin = rows.filter((r) => r.words < 250 && !r.path.startsWith("/admin"));
const missingDesc = rows.filter((r) => !r.desc);

console.log(`pages built:            ${rows.length}`);
console.log(`noindex pages:          ${noindex.length} ${noindex.length ? "→ " + noindex.map((r) => r.path).join(", ") : ""}`);
console.log(`canonical mismatches:   ${canonicalMismatch.length}`);
console.log(`missing description:    ${missingDesc.length}`);
console.log(`thin pages (<250 words): ${thin.length}${thin.length ? " → " + thin.map((r) => r.path).join(", ") : ""}`);
console.log(`median words:           ${rows.map((r) => r.words).sort((a, b) => a - b)[Math.floor(rows.length / 2)]}`);

const problems = noindex.filter((r) => !r.path.startsWith("/admin")).length + canonicalMismatch.length + missingDesc.length + thin.length;
process.exitCode = problems ? 1 : 0;
