import type { APIRoute } from "astro";
import { effectiveRoutes } from "../lib/registry";
import { SITE_URL } from "../data/site";
import { loadWiki } from "../lib/wiki";

export const prerender = false;

export const GET: APIRoute = async () => {
  const wiki = loadWiki();
  const payload = {
    site: SITE_URL,
    generated: new Date().toISOString(),
    counts: {
      urls: effectiveRoutes().length,
      wikiPublished: wiki.published.length,
      wikiSkipped: wiki.skipped.length,
    },
    urls: effectiveRoutes().map((route) => ({
      path: route.path,
      title: route.title,
      description: route.description,
      type: route.type,
      sitemapGroup: route.sitemapGroup,
      priority: route.priority,
      parent: route.parent ?? null,
      lastReviewed: route.lastReviewed ?? null,
    })),
  };
  return new Response(JSON.stringify(payload, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });
};
