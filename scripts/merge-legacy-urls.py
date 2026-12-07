#!/usr/bin/env python3
"""Bring every indexed URL from the old repo into this build at its exact path.

The rule: if Search Console shows the URL, and the old repo has a page for it,
this build must serve it at the same path. Nothing is invented — the copy is
carried across, and the shell around it (hero, breadcrumbs, schema, question
block) comes from the current template.

Output: content/legacy/<slug>.mdx with `path:` in the frontmatter, which
src/pages/[...path].astro renders at that exact URL.

Usage: python3 scripts/merge-legacy-urls.py <old-repo-path> <gsc-pages.csv>
"""
from __future__ import annotations

import csv
import json
import os
import re
import sys

OUT = "content/legacy"


def unescape(text: str) -> str:
    return (
        text.replace("\\'", "'").replace('\\"', '"')
        .replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
        .replace("&quot;", '"').replace("&#39;", "'").replace("&nbsp;", " ")
    )


def grab(text: str, pattern: str, default: str = "") -> str:
    match = re.search(pattern, text, re.S)
    return unescape(match.group(1).strip()) if match else default


def parse(path: str) -> dict | None:
    raw = open(path, encoding="utf-8", errors="ignore").read()

    title = grab(raw, r'const title\s*=\s*"([^"]+)"') or grab(raw, r'const title\s*=\s*\'([^\']+)\'')
    if not title:
        title = grab(raw, r"<h1[^>]*>([\s\S]*?)</h1>")
    if not title:
        return None

    description = (
        grab(raw, r'const description\s*=\s*"([^"]+)"')
        or grab(raw, r'const description\s*=\s*\'([^\']+)\'')
        or grab(raw, r'<meta name="description" content="([^"]*)"')
    )

    date = grab(raw, r'const datePublished\s*=\s*"([^"]+)"') or grab(raw, r'const dateModified\s*=\s*"([^"]+)"')

    body_end = raw.find("</Layout>")
    body = raw[:body_end] if body_end > 0 else raw

    lede = grab(body, r'<p class="lede">([\s\S]*?)</p>')

    takeaways = [
        unescape(item.strip())
        for ul in re.findall(r'<ul class="key-takeaways">([\s\S]*?)</ul>', body)
        for item in re.findall(r"<li>([\s\S]*?)</li>", ul)
    ]

    sections = []
    for block in re.findall(r"<section[^>]*>([\s\S]*?)</section>", body):
        heading = grab(block, r"<h2[^>]*>([\s\S]*?)</h2>")
        paragraphs = [unescape(re.sub(r"\s+", " ", p).strip()) for p in re.findall(r"<p[^>]*>([\s\S]*?)</p>", block)]
        bullets = [
            unescape(item.strip())
            for ul in re.findall(r"<ul[^>]*>([\s\S]*?)</ul>", block)
            for item in re.findall(r"<li>([\s\S]*?)</li>", ul)
        ]
        if heading and heading.lower() in ("related services", "related", "related pages"):
            continue
        if paragraphs or bullets:
            sections.append({"h2": heading, "paragraphs": paragraphs, "bullets": bullets})

    faqs = []
    faq_block = re.search(r"const faqItems\s*=\s*\[([\s\S]*?)\n\];", raw)
    if faq_block:
        for q, a in re.findall(r'q:\s*"((?:[^"\\]|\\.)*)"\s*,\s*a:\s*"((?:[^"\\]|\\.)*)"', faq_block.group(1)):
            faqs.append({"q": unescape(q), "a": unescape(a)})

    words = len(" ".join(
        [lede] + takeaways + [p for s in sections for p in s["paragraphs"]] + [f["a"] for f in faqs]
    ).split())

    return {
        "title": title, "description": description, "date": date or "2026-09-23",
        "lede": lede, "takeaways": takeaways, "sections": sections, "faqs": faqs, "words": words,
    }


def to_mdx(url_path: str, data: dict) -> str:
    lines = ["---"]
    lines.append("path: %s" % json.dumps(url_path))
    lines.append("title: %s" % json.dumps(data["title"], ensure_ascii=False))
    lines.append("description: %s" % json.dumps(data["description"], ensure_ascii=False))
    lines.append("dateUpdated: %s" % json.dumps(data["date"]))
    lines.append('mergedFrom: "ewaste-kochi-main"')
    lines.append("---")
    lines.append("")
    if data["lede"]:
        lines += [data["lede"], ""]
    for section in data["sections"]:
        if section["h2"]:
            lines += ["## %s" % section["h2"], ""]
        for paragraph in section["paragraphs"]:
            lines += [paragraph, ""]
        for bullet in section["bullets"]:
            lines.append("- %s" % bullet)
        if section["bullets"]:
            lines.append("")
    if data["faqs"]:
        lines += ["## Questions", ""]
        for faq in data["faqs"]:
            lines += ["### %s" % faq["q"], "", faq["a"], ""]
    return "\n".join(lines).rstrip() + "\n"


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__, file=sys.stderr)
        return 2
    old_repo, gsc_csv = sys.argv[1], sys.argv[2]

    # every URL Search Console has shown, normalised
    wanted: dict[str, tuple[int, int]] = {}
    with open(gsc_csv, encoding="utf-8-sig") as handle:
        for row in csv.DictReader(handle):
            url = row["Top pages"].replace("https://www.ewastekochi.com", "").replace("https://ewastekochi.com", "") or "/"
            if not url.startswith("/"):
                url = "/" + url
            wanted[url if url == "/" else url.rstrip("/") + "/"] = (
                int(row["Impressions"]), int(row["Clicks"])
            )

    # what this build already serves
    built = set()
    for root, _dirs, files in os.walk("dist/client"):
        if "index.html" in files:
            rel = os.path.relpath(root, "dist/client").replace(os.sep, "/")
            built.add("/" if rel == "." else "/" + rel + "/")

    # what the old repo can supply
    sources = {}
    pages_root = os.path.join(old_repo, "src/pages")
    for root, _dirs, files in os.walk(pages_root):
        if "index.astro" not in files:
            continue
        rel = os.path.relpath(root, pages_root).replace(os.sep, "/")
        route = "/" if rel == "." else "/" + rel + "/"
        if any(part.startswith("[") for part in route.split("/")):
            continue
        sources[route] = os.path.join(root, "index.astro")

    os.makedirs(OUT, exist_ok=True)
    written, thin = [], []
    for route, (impressions, clicks) in wanted.items():
        if route in built or route not in sources:
            continue
        data = parse(sources[route])
        if not data:
            continue
        slug = route.strip("/").replace("/", "-") or "home"
        with open(os.path.join(OUT, f"{slug}.mdx"), "w", encoding="utf-8") as handle:
            handle.write(to_mdx(route, data))
        written.append((route, impressions, clicks, data["words"]))
        if data["words"] < 300:
            thin.append(route)

    print(f"legacy pages written: {len(written)}", file=sys.stderr)
    print(f"  impressions carried: {sum(w[1] for w in written):,}", file=sys.stderr)
    print(f"  clicks carried: {sum(w[2] for w in written)}", file=sys.stderr)
    print(f"  under 300 words: {len(thin)}", file=sys.stderr)

    with open("/scratch/output/legacy-merged.csv", "w", encoding="utf-8") as handle:
        handle.write("path,impressions,clicks,words\n")
        for route, impressions, clicks, words in sorted(written, key=lambda x: -x[1]):
            handle.write(f"{route},{impressions},{clicks},{words}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
