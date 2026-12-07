// Wiki content loader.
//
// The source folder (content/wiki) came from the WIKI.EWASTE project. Most of
// those files are unfilled templates: 233 of 243 still contain bracketed
// placeholders such as "[Complete definition of …]" or are under 300 words.
// They are NOT published. A file is publishable only when it clears the gate
// below, so the site never ships filler as if it were an article.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import matter from "gray-matter";

const CONTENT_ROOT = join(process.cwd(), "content", "wiki");
const BLOG_ROOT = join(process.cwd(), "content", "blog");
const PLACEHOLDER = /\[(Complete|Insert|TODO|Add|Your)\b/i;
const MIN_WORDS = 300;

export interface WikiArticle {
  slug: string;
  category: string;
  path: string;
  title: string;
  description: string;
  body: string;
  words: number;
  tier?: string;
  updated?: string;
}

export interface WikiScan {
  published: WikiArticle[];
  skipped: { file: string; reason: string }[];
}

let cache: WikiScan | null = null;
let blogCache: WikiScan | null = null;

export function loadWiki(): WikiScan {
  return scan(CONTENT_ROOT, "wiki");
}

export function loadBlog(): WikiScan {
  return scan(BLOG_ROOT, "blog");
}

function scan(root: string, section: "wiki" | "blog"): WikiScan {
  if (section === "wiki" && cache) return cache;
  if (section === "blog" && blogCache) return blogCache;

  const published: WikiArticle[] = [];
  const skipped: { file: string; reason: string }[] = [];

  let files: string[] = [];
  try {
    files = walk(root);
  } catch {
    const empty = { published, skipped };
    if (section === "wiki") cache = empty; else blogCache = empty;
    return empty;
  }

  for (const file of files) {
    const rel = relative(root, file).split(sep).join("/");
    const raw = readFileSync(file, "utf8");
    const words = raw.split(/\s+/).filter(Boolean).length;

    if (/README\.md$/i.test(file)) {
      skipped.push({ file: rel, reason: "readme, not an article" });
      continue;
    }
    if (PLACEHOLDER.test(raw)) {
      skipped.push({ file: rel, reason: "unfilled placeholder" });
      continue;
    }
    if (words < MIN_WORDS) {
      skipped.push({ file: rel, reason: `thin (${words} words)` });
      continue;
    }

    const parsed = matter(raw);
    const category = rel.includes("/") ? rel.split("/")[0] : "general";
    const slug = String(parsed.data.slug ?? rel.replace(/\.mdx?$/, "").split("/").pop());
    const title = String(parsed.data.title ?? parsed.data.term ?? slug);

    published.push({
      slug,
      category,
      path: section === "wiki" ? `/wiki/${category}/${slug}/` : `/blog/${slug}/`,
      title,
      description: String(parsed.data.description ?? firstParagraph(parsed.content) ?? title),
      body: parsed.content.trim(),
      words,
      tier: parsed.data.tier ? String(parsed.data.tier) : undefined,
      updated: parsed.data.dateUpdated ? String(parsed.data.dateUpdated) : undefined,
    });
  }

  published.sort((a, b) => a.title.localeCompare(b.title));
  const result = { published, skipped };
  if (section === "wiki") cache = result; else blogCache = result;
  return result;
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.mdx?$/.test(entry)) out.push(full);
  }
  return out;
}

function firstParagraph(markdown: string): string {
  const line = markdown
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 60 && !l.startsWith("#") && !l.startsWith("-") && !l.startsWith("|"));
  return line ? line.replace(/[*_`>]/g, "").slice(0, 300) : "";
}
