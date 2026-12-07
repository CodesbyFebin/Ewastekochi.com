#!/usr/bin/env python3
"""Merge the pages from the production repo into this build.

The repo expresses every article as an .astro file with the copy inline. This
reads those files, pulls out the parts that are content (title, description,
lede, takeaways, sections, FAQs), and writes MDX that the blog and wiki routes
here already know how to render.

Nothing is rewritten: the text is carried across as written. What changes is the
shell around it — hero, breadcrumbs, schema, related links, the question block.

Usage:
  python3 scripts/merge-repo-content.py /path/to/repo
"""
from __future__ import annotations

import json
import os
import re
import sys

OUT_BLOG = "content/blog"
OUT_WIKI = "content/wiki"

SKIP = {"[...legacy]", "[slug]", "index.astro"}


def unescape(text: str) -> str:
    return (
        text.replace("\\'", "'")
        .replace('\\"', '"')
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", '"')
        .replace("&#39;", "'")
        .replace("&nbsp;", " ")
    )


def grab(text: str, pattern: str, default: str = "") -> str:
    match = re.search(pattern, text, re.S)
    return unescape(match.group(1).strip()) if match else default


def parse_astro(path: str) -> dict | None:
    raw = open(path, encoding="utf-8", errors="ignore").read()

    title = grab(raw, r'const title\s*=\s*"([^"]+)"') or grab(raw, r'const title\s*=\s*\'([^\']+)\'')
    description = grab(raw, r'const description\s*=\s*"([^"]+)"') or grab(
        raw, r'const description\s*=\s*\'([^\']+)\''
    )
    if not title:
        return None

    published = grab(raw, r'const datePublished\s*=\s*"([^"]+)"') or grab(
        raw, r'const dateModified\s*=\s*"([^"]+)"'
    )

    body_start = raw.find("</Layout>")
    body = raw[:body_start] if body_start > 0 else raw

    lede = grab(body, r'<p class="lede">([\s\S]*?)</p>')

    takeaways = [
        unescape(item.strip())
        for item in re.findall(r'<ul class="key-takeaways">([\s\S]*?)</ul>', body, re.S)
        for item in re.findall(r"<li>([\s\S]*?)</li>", item)
    ]

    sections = []
    for block in re.findall(r"<section>([\s\S]*?)</section>", body):
        heading = grab(block, r"<h2[^>]*>([\s\S]*?)</h2>")
        paragraphs = [
            unescape(re.sub(r"\s+", " ", p).strip())
            for p in re.findall(r"<p[^>]*>([\s\S]*?)</p>", block)
        ]
        bullets = [
            unescape(item.strip())
            for ul in re.findall(r"<ul[^>]*>([\s\S]*?)</ul>", block)
            for item in re.findall(r"<li>([\s\S]*?)</li>", ul)
        ]
        if heading and heading.lower() in ("related services", "related"):
            continue
        if not paragraphs and not bullets:
            continue
        sections.append({"h2": heading, "paragraphs": paragraphs, "bullets": bullets})

    faqs = []
    faq_block = re.search(r"const faqItems\s*=\s*\[([\s\S]*?)\n\];", raw)
    if faq_block:
        for q, a in re.findall(r'q:\s*"((?:[^"\\]|\\.)*)"\s*,\s*a:\s*"((?:[^"\\]|\\.)*)"', faq_block.group(1)):
            faqs.append({"q": unescape(q), "a": unescape(a)})

    word_count = len(" ".join(
        [lede] + takeaways + [p for s in sections for p in s["paragraphs"]] + [f["a"] for f in faqs]
    ).split())

    return {
        "title": title,
        "description": description,
        "date": published or "2026-09-23",
        "lede": lede,
        "takeaways": takeaways,
        "sections": sections,
        "faqs": faqs,
        "words": word_count,
    }


def to_mdx(slug: str, data: dict, cluster: str) -> str:
    lines = ["---"]
    lines.append('title: %s' % json.dumps(data["title"], ensure_ascii=False))
    lines.append('description: %s' % json.dumps(data["description"], ensure_ascii=False))
    lines.append('slug: %s' % json.dumps(slug))
    lines.append('dateUpdated: %s' % json.dumps(data["date"]))
    if cluster:
        lines.append('cluster: %s' % json.dumps(cluster))
    lines.append('mergedFrom: "ewaste-kochi-main"')
    lines.append("---")
    lines.append("")

    if data["lede"]:
        lines.append(data["lede"])
        lines.append("")

    for section in data["sections"]:
        if section["h2"]:
            lines.append("## %s" % section["h2"])
            lines.append("")
        for paragraph in section["paragraphs"]:
            lines.append(paragraph)
            lines.append("")
        for bullet in section["bullets"]:
            lines.append("- %s" % bullet)
        if section["bullets"]:
            lines.append("")

    if data["faqs"]:
        lines.append("## Questions")
        lines.append("")
        for faq in data["faqs"]:
            lines.append("### %s" % faq["q"])
            lines.append("")
            lines.append(faq["a"])
            lines.append("")

    return "\n".join(lines).rstrip() + "\n"


def main() -> int:
    if len(sys.argv) < 2:
        print("usage: merge-repo-content.py <repo-path>", file=sys.stderr)
        return 2
    repo = sys.argv[1]

    os.makedirs(OUT_BLOG, exist_ok=True)
    os.makedirs(OUT_WIKI, exist_ok=True)

    written, skipped, thin = [], [], []
    sources = [
        ("blog", os.path.join(repo, "src/pages/blog")),
        ("wiki", os.path.join(repo, "src/pages/wiki")),
        ("locations", os.path.join(repo, "src/pages/locations")),
    ]

    for cluster, base in sources:
        if not os.path.isdir(base):
            continue
        for entry in sorted(os.listdir(base)):
            if entry in SKIP or not os.path.isdir(os.path.join(base, entry)):
                continue
            page = os.path.join(base, entry, "index.astro")
            if not os.path.exists(page):
                continue
            data = parse_astro(page)
            if not data:
                skipped.append(entry)
                continue
            slug = entry
            target_dir = OUT_BLOG if cluster in ("blog", "locations") else OUT_WIKI
            path = os.path.join(target_dir, f"{slug}.mdx")
            if os.path.exists(path):
                skipped.append(entry)
                continue
            with open(path, "w", encoding="utf-8") as handle:
                handle.write(to_mdx(slug, data, cluster))
            written.append((cluster, slug, data["words"]))
            if data["words"] < 300:
                thin.append((slug, data["words"]))

    # the repo's own MDX articles carry real frontmatter already
    articles = os.path.join(repo, "src/content/articles")
    copied = 0
    if os.path.isdir(articles):
        for name in sorted(os.listdir(articles)):
            if not name.endswith((".mdx", ".md")):
                continue
            raw = open(os.path.join(articles, name), encoding="utf-8").read()
            slug_match = re.search(r'^slug:\s*"?(.+?)"?\s*$', raw, re.M)
            slug = (slug_match.group(1).split("/")[-1] if slug_match else name.rsplit(".", 1)[0]).strip()
            path = os.path.join(OUT_BLOG, f"{slug}.mdx")
            if os.path.exists(path):
                skipped.append(slug)
                continue
            with open(path, "w", encoding="utf-8") as handle:
                handle.write(raw)
            copied += 1

    print(f"merged: {len(written)} pages from .astro, {copied} MDX articles", file=sys.stderr)
    print(f"skipped (already present or unparseable): {len(skipped)}", file=sys.stderr)
    print(f"under 300 words after merge: {len(thin)}", file=sys.stderr)
    with open("/scratch/output/merged-pages.csv", "w", encoding="utf-8") as handle:
        handle.write("cluster,slug,words,thin\n")
        for cluster, slug, words in written:
            handle.write(f'{cluster},{slug},{words},{"yes" if words < 300 else "no"}\n')
    return 0


if __name__ == "__main__":
    sys.exit(main())
