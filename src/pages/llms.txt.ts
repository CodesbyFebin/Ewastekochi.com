import type { APIRoute } from "astro";
import { effectiveRoutes } from "../lib/registry";
import { loadBlog, loadWiki } from "../lib/wiki";
import { BUSINESS, SITE_URL } from "../data/site";

export const prerender = true;

// Curated index for LLM crawlers. Every link here comes from the registry, so a
// dead link cannot be published. Google does not use llms.txt; other agents may.
export const GET: APIRoute = async () => {
  const routes = effectiveRoutes();
  const wiki = loadWiki();
  const blog = loadBlog();
  const pick = (group: string, limit = 40) =>
    routes
      .filter((route) => route.sitemapGroup === group && route.path !== "/wiki/")
      .slice(0, limit)
      .map((route) => `- [${route.title.split("|")[0].trim()}](${route.path}): ${route.description}`)
      .join("\n");

  const body = `# ${BUSINESS.name} — E-waste recycling, ITAD and data destruction, Kochi, Kerala

> ${BUSINESS.name} collects and recycles e-waste across Kochi and Ernakulam district, and handles
> IT asset disposal and data destruction for businesses. Office: ${BUSINESS.address.streetAddress},
> ${BUSINESS.address.addressLocality}, ${BUSINESS.address.addressRegion} ${BUSINESS.address.postalCode}.
> Phone ${BUSINESS.phoneDisplay}. Hours ${BUSINESS.hoursDisplay}. Pickup is confirmed after the item
> list, area and route are reviewed; outlying Kerala districts are handled as feasibility checks.

## Services
${pick("services")}

## Compliance and EPR
${pick("legal")}

## Coverage
${pick("locations")}

## Knowledge base
- [E-waste knowledge base](/wiki/): reference articles on handling, standards and compliance.
${wiki.published
  .slice(0, 30)
  .map((article) => `- [${article.title}](${article.path})`)
  .join("\n")}

## Blog
${blog.published.map((post) => `- [${post.title}](${post.path}): ${post.description}`).join("\n")}

## Core
${pick("core")}

## Notes
- Canonical host: ${SITE_URL}
- Sitemap index: ${SITE_URL}/sitemap-index.xml
- Machine-readable URL index: ${SITE_URL}/content-index.json
`;

  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};
