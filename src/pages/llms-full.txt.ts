import type { APIRoute } from "astro";
import { effectiveRoutes } from "../lib/registry";
import { loadBlog, loadWiki } from "../lib/wiki";
import { BUSINESS, SITE_URL } from "../data/site";

export const prerender = true;

// Companion to /llms.txt: the whole published site as one Markdown document.
export const GET: APIRoute = async () => {
  const wiki = loadWiki();
  const blog = loadBlog();
  const parts: string[] = [
    `# ${BUSINESS.name} (${SITE_URL})`,
    `\nOffice: ${BUSINESS.address.streetAddress}, ${BUSINESS.address.addressLocality}, ${BUSINESS.address.addressRegion} ${BUSINESS.address.postalCode}. Phone ${BUSINESS.phoneDisplay}. Hours ${BUSINESS.hoursDisplay}.\n`,
    `## Page index\n`,
    ...effectiveRoutes().map((route) => `- ${route.path} — ${route.title}`),
    `\n## Knowledge base articles\n`,
  ];

  for (const article of wiki.published) {
    parts.push(`\n---\n\n# ${article.title}\n\nSource: ${SITE_URL}${article.path}\n\n${article.body}\n`);
  }
  for (const post of blog.published) {
    parts.push(`\n---\n\n# ${post.title}\n\nSource: ${SITE_URL}${post.path}\n\n${post.body}\n`);
  }

  return new Response(parts.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};
