// Legacy indexed URLs.
//
// Search Console shows these paths being served today. They are not part of the
// 143-page audited set and they are not new content: they are the pages Google
// already has, carried across so a rebuild does not lose them. Each keeps its
// exact path — no redirect, no rename.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

const ROOT = join(process.cwd(), "content", "legacy");

export interface LegacyPage {
  slug: string;
  path: string;
  title: string;
  description: string;
  body: string;
  updated?: string;
  words: number;
}

let cache: LegacyPage[] | null = null;

export function loadLegacy(): LegacyPage[] {
  if (cache) return cache;
  let files: string[] = [];
  try {
    files = readdirSync(ROOT).filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));
  } catch {
    cache = [];
    return cache;
  }

  cache = files
    .map((file) => {
      const raw = readFileSync(join(ROOT, file), "utf8");
      const { data, content } = matter(raw);
      const path = String(data.path ?? "");
      if (!path.startsWith("/")) return null;
      return {
        slug: file.replace(/\.mdx?$/, ""),
        path,
        title: String(data.title ?? ""),
        description: String(data.description ?? ""),
        body: content.trim(),
        updated: data.dateUpdated ? String(data.dateUpdated) : undefined,
        words: content.trim().split(/\s+/).filter(Boolean).length,
      } as LegacyPage;
    })
    .filter((page): page is LegacyPage => Boolean(page && page.title && page.body))
    .sort((a, b) => a.path.localeCompare(b.path));

  return cache;
}
