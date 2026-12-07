import type { APIRoute } from "astro";
import { GROUPS, effectiveRoutes, type Group } from "../../lib/registry";
import { SITE_URL } from "../../data/site";

export const prerender = true;

// Prerendered so the sitemap is a static file, never a database read at request
// time. The group list comes from the registry, so a new group appears here too.
export function getStaticPaths() {
  return GROUPS.map((group) => ({ params: { group } }));
}

export const GET: APIRoute = async ({ params }) => {
  const group = params.group as Group;
  if (!GROUPS.includes(group)) return new Response("Not found", { status: 404 });

  const today = new Date().toISOString().slice(0, 10);
  const urls = effectiveRoutes()
    .filter((route) => route.sitemapGroup === group)
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(
      (route) => `  <url>
    <loc>${SITE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority.toFixed(1)}</priority>
  </url>`,
    )
    .join("\n");

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" },
  });
};
