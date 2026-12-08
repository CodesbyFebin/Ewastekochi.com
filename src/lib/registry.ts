// The published URL set: route registry + wiki articles, with admin overrides
// applied. Every sitemap, content-index and llms endpoint reads from here so
// the four surfaces can never disagree with each other.
import { ROUTES, type RouteEntry } from "../data/routes";
import { getOverrides } from "./db";
import { loadBlog, loadWiki } from "./wiki";
import { DISPOSAL_ITEMS } from "../data/disposal";

export const GROUPS = ["core", "services", "locations", "legal", "wiki", "blog"] as const;
export type Group = (typeof GROUPS)[number];

export function effectiveRoutes(): RouteEntry[] {
  const overrides = getOverrides();
  const wiki = loadWiki();

  const blog = loadBlog();
  const blogRoutes: RouteEntry[] = blog.published.map((post) => ({
    path: post.path,
    changefreq: "monthly",
    priority: 0.6,
    title: post.title,
    description: post.description,
    type: "blog",
    sitemapGroup: "blog",
    lang: "en-IN",
    parent: "/blog/",
    indexable: true,
  }));

  const wikiRoutes: RouteEntry[] = wiki.published.map((article) => ({
    path: article.path,
    changefreq: "monthly",
    priority: 0.6,
    title: article.title,
    description: article.description,
    type: "blog",
    sitemapGroup: "wiki",
    lang: "en-IN",
    parent: "/wiki/",
    indexable: true,
  }));

  const disposalRoutes: RouteEntry[] = DISPOSAL_ITEMS.map((item) => ({
    path: `/disposal/${item.slug}/`,
    changefreq: "monthly",
    priority: 0.7,
    title: `How to Dispose of ${item.name === "Old TV" ? "an Old TV" : "a " + item.name} in Kochi | Collection & Recycling`,
    description: item.answer.slice(0, 155),
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/disposal/",
    indexable: true,
  }));

  return [...ROUTES, ...wikiRoutes, ...blogRoutes, ...disposalRoutes]
    .map((route) => {
      const override = overrides.get(route.path);
      if (!override) return route;
      return {
        ...route,
        indexable: override.indexable === 1,
        priority: override.priority ?? route.priority,
      };
    })
    .filter((route) => route.indexable !== false && (!route.status || route.status === "published"));
}
