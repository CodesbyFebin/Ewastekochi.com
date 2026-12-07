// Guard against publishing internal links to pages this build does not have.
// Components filter their link lists through linkExists() so a missing page
// shows up as an absent link, never as a 404 in the rendered HTML.
import { ROUTES } from "../data/routes";
import { loadBlog } from "./blog";
import { loadWiki } from "./wiki";

const STATIC_ENDPOINTS = new Set([
  "/ai.txt",
  "/ai-sitemap.xml",
  "/feed.xml",
  "/ads.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/content-index.json",
  "/sitemap-index.xml",
  "/sitemaps/core.xml",
  "/sitemaps/services.xml",
  "/sitemaps/locations.xml",
  "/sitemaps/legal.xml",
  "/sitemaps/wiki.xml",
]);

let cached: Set<string> | null = null;

export function existingPaths(): Set<string> {
  if (cached) return cached;
  const paths = new Set<string>(ROUTES.map((route) => route.path));
  for (const article of loadBlog().published) paths.add(article.path);
  for (const article of loadWiki().published) paths.add(article.path);
  for (const endpoint of STATIC_ENDPOINTS) paths.add(endpoint);
  cached = paths;
  return paths;
}

export function linkExists(href: string): boolean {
  return existingPaths().has(href);
}
