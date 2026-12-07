import type { APIRoute } from "astro";
import { GROUPS, effectiveRoutes } from "../lib/registry";
import { SITE_URL } from "../data/site";

export const prerender = true;

export const GET: APIRoute = async () => {
  const today = new Date().toISOString().slice(0, 10);
  const routes = effectiveRoutes();

  const body = GROUPS.filter((group) => routes.some((route) => route.sitemapGroup === group))
    .map(
      (group) => `  <sitemap>
    <loc>${SITE_URL}/sitemaps/${group}.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>`,
    )
    .join("\n");

  return xml(`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</sitemapindex>`);
};

function xml(body: string): Response {
  return new Response(body, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" },
  });
}
