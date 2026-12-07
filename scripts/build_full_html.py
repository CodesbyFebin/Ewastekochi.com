#!/usr/bin/env python3
"""Build one self-contained HTML file containing every page of the site.

Reads the prerendered output in dist/client, takes each page's <main> content,
inlines the CSS once and the photographs once (as a JS map), and adds hash
routing, a search box and a theme switch so 143 pages stay navigable in one file.

Usage: python3 scripts/build_full_html.py
"""
from __future__ import annotations

import base64
import html as html_mod
import json
import mimetypes
import os
import re
import sys

ROOT = "dist" if os.path.exists("dist/index.html") else "dist/client"
OUT = "/scratch/output/ewastekochi-all-pages.html"

GROUP_LABELS = {
    "services": "Services",
    "itad": "Data destruction & ITAD",
    "corporate": "Corporate",
    "industries": "Industries",
    "locations": "Locations",
    "disposal": "Disposal guides",
    "blog": "Blog",
    "wiki": "Knowledge base",
    "epr": "Compliance",
    "core": "Company",
    "legal": "Legal",
}

GROUP_ORDER = [
    "services", "itad", "corporate", "industries", "locations",
    "disposal", "blog", "wiki", "epr", "core", "legal",
]

SHELL_CSS = """
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: var(--color-bg); color: var(--color-text); }
.shell { display: grid; grid-template-columns: 288px minmax(0, 1fr); min-height: 100vh; }
.side {
  border-right: 1px solid var(--color-border); background: var(--color-surface);
  padding: 0.9rem; position: sticky; top: 0; height: 100vh; overflow-y: auto;
}
.side-head { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.8rem; }
.side-head strong { font-size: 0.95rem; }
.side-head span { display: block; font-size: 0.7rem; color: var(--color-muted); }
.search {
  width: 100%; padding: 0.55rem 0.6rem; border-radius: 8px; border: 1px solid var(--color-border);
  background: var(--color-bg); color: var(--color-text); font: inherit; font-size: 16px; margin-bottom: 0.7rem;
}
.nav-group { border-bottom: 1px solid var(--color-border); }
.nav-group summary {
  cursor: pointer; padding: 0.5rem 0.2rem; font-weight: 800; font-size: 0.82rem; list-style: none;
  display: flex; justify-content: space-between; gap: 0.5rem;
}
.nav-group summary::-webkit-details-marker { display: none; }
.nav-group .count { color: var(--color-muted); font-weight: 600; font-size: 0.72rem; }
.nav-group ul { list-style: none; margin: 0 0 0.5rem; padding: 0 0 0 0.2rem; }
.nav-group a {
  display: block; padding: 0.35rem 0.4rem; border-radius: 6px; color: var(--color-muted);
  text-decoration: none; font-size: 0.8rem; line-height: 1.35;
}
.nav-group a:hover { background: var(--color-surface-strong); color: var(--color-text); }
.nav-group a[aria-current="page"] { background: var(--color-accent); color: var(--color-text); font-weight: 700; }
.main { min-width: 0; }
.bar {
  position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 0.6rem;
  padding: 0.55rem 1rem; background: var(--color-surface); border-bottom: 1px solid var(--color-border);
}
.bar .spacer { flex: 1; }
.bar button {
  min-height: 40px; padding: 0 0.8rem; border-radius: 8px; border: 1px solid var(--color-border);
  background: var(--color-bg); color: var(--color-text); font: inherit; font-size: 0.82rem;
  font-weight: 700; cursor: pointer;
}
.bar .menu-toggle { display: none; }
.view { padding: 1rem; max-width: 1120px; margin-inline: auto; }
@media (max-width: 900px) {
  .shell { grid-template-columns: 1fr; }
  .side {
    position: fixed; inset: 0 auto 0 0; width: 84vw; max-width: 320px; z-index: 40;
    transform: translateX(-100%); transition: transform 0.2s ease;
  }
  .side.open { transform: none; box-shadow: 0 0 40px rgba(0, 0, 0, 0.4); }
  .bar .menu-toggle { display: inline-flex; }
}
"""

SHELL_JS = """
const PAGES = __PAGES__;
const IMAGES = __IMAGES__;
const BY_PATH = new Map(PAGES.map(function (p) { return [p.path, p]; }));

function render() {
  var path = (location.hash || "#/").slice(1) || "/";
  var page = BY_PATH.get(path) || BY_PATH.get(path + "/") || BY_PATH.get("/");
  var view = document.getElementById("view");
  view.innerHTML = page.body;
  view.querySelectorAll("img").forEach(function (img) {
    var src = img.getAttribute("src");
    if (IMAGES[src]) img.setAttribute("src", IMAGES[src]);
  });
  document.getElementById("crumb").textContent = page.path;
  document.title = page.title;
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    if (a.getAttribute("data-nav") === page.path) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0 });
  document.getElementById("side").classList.remove("open");
}

window.addEventListener("hashchange", render);
render();

document.getElementById("search").addEventListener("input", function (event) {
  var term = event.target.value.toLowerCase().trim();
  document.querySelectorAll(".nav-group").forEach(function (group) {
    var shown = 0;
    group.querySelectorAll("li").forEach(function (item) {
      var hit = !term || item.textContent.toLowerCase().indexOf(term) !== -1;
      item.style.display = hit ? "" : "none";
      if (hit) shown++;
    });
    group.style.display = shown ? "" : "none";
    if (term) group.open = true;
  });
});

document.getElementById("themeToggle").addEventListener("click", function () {
  var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("ek-theme", next); } catch (e) {}
});

var side = document.getElementById("side");
var menuToggle = document.getElementById("menuToggle");
menuToggle.addEventListener("click", function () {
  var open = side.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
document.addEventListener("click", function (event) {
  if (!side.classList.contains("open")) return;
  if (side.contains(event.target) || menuToggle.contains(event.target)) return;
  side.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
});
"""

THEME_BOOT = """
(function () {
  try {
    var stored = localStorage.getItem("ek-theme");
    var system = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    document.documentElement.dataset.theme = stored === "light" || stored === "dark" ? stored : system;
  } catch (e) { document.documentElement.dataset.theme = "dark"; }
})();
"""

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en-IN" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Ewaste Kochi — full site, __COUNT__ pages</title>
<meta name="description" content="Every page of the Ewaste Kochi build in one self-contained HTML file." />
<meta name="robots" content="noindex, nofollow" />
<script>__THEME_BOOT__</script>
<style>
__CSS__
__SHELL_CSS__
</style>
</head>
<body>
<div class="shell">
  <aside class="side" id="side">
    <div class="side-head">
      <div>
        <strong>Ewaste Kochi</strong>
        <span>__COUNT__ pages · full build</span>
      </div>
    </div>
    <input class="search" id="search" type="search" placeholder="Search pages…" aria-label="Search pages" />
    <nav id="nav">__NAV__</nav>
  </aside>

  <div class="main">
    <div class="bar">
      <button class="menu-toggle" id="menuToggle" aria-expanded="false" aria-controls="side">Menu</button>
      <span id="crumb" style="font-size:0.8rem;color:var(--color-muted)"></span>
      <span class="spacer"></span>
      <button id="themeToggle" type="button">Theme</button>
    </div>
    <div class="view" id="view"></div>
  </div>
</div>
<script>__SHELL_JS__</script>
</body>
</html>
"""


def read(path: str) -> str:
    with open(path, encoding="utf-8") as handle:
        return handle.read()


def route_of(file_path: str) -> str:
    rel = os.path.relpath(file_path, ROOT).replace(os.sep, "/")
    route = "/" + rel[: -len("index.html")]
    return route.rstrip("/") + "/" if route != "/" else "/"


def group_of(route: str) -> str:
    parts = [p for p in route.split("/") if p]
    if not parts:
        return "core"
    head = parts[0]
    if head in GROUP_LABELS:
        return head
    return "core"


def clean_main(body: str) -> str:
    body = re.sub(r'<nav class="breadcrumbs"[\s\S]*?</nav>', "", body, count=1)
    return body


def inline_css() -> str:
    astro_dir = os.path.join(ROOT, "_astro")
    if not os.path.isdir(astro_dir):
        return ""
    css_files = sorted(
        os.path.join(astro_dir, f) for f in os.listdir(astro_dir) if f.endswith(".css")
    )
    return "\n".join(read(f) for f in css_files)


def main() -> int:
    pages = []
    for dirpath, _dirnames, filenames in os.walk(ROOT):
        if "index.html" not in filenames:
            continue
        file_path = os.path.join(dirpath, "index.html")
        raw = read(file_path)
        route = route_of(file_path)

        title_match = re.search(r"<title>(.*?)</title>", raw, re.S)
        title = html_mod.unescape(title_match.group(1).strip()) if title_match else route
        desc_match = re.search(r'<meta name="description" content="([^"]*)"', raw)
        description = html_mod.unescape(desc_match.group(1)) if desc_match else ""

        main_match = re.search(r'<main id="main-content"[^>]*>([\s\S]*?)</main>', raw)
        if not main_match:
            continue

        pages.append(
            {
                "path": route,
                "title": title,
                "desc": description,
                "group": group_of(route),
                "body": clean_main(main_match.group(1)).strip(),
            }
        )

    pages.sort(
        key=lambda p: (
            GROUP_ORDER.index(p["group"]) if p["group"] in GROUP_ORDER else 99,
            p["path"],
        )
    )
    print(f"pages: {len(pages)}", file=sys.stderr)

    # Every image reference is normalised to the 900px file, which is the one embedded.
    for page in pages:
        page["body"] = re.sub(
            r"/img/([A-Za-z0-9._-]+?)-\d+\.(jpg|png|webp)", r"/img/\1-900.\2", page["body"]
        )

    images: dict[str, str] = {}
    for page in pages:
        for src in re.findall(r"/img/[A-Za-z0-9._-]+\.(?:jpg|png|webp)", page["body"]):
            if src in images:
                continue
            local = os.path.join(ROOT, src.lstrip("/"))
            if not os.path.exists(local):
                continue
            mime = mimetypes.guess_type(local)[0] or "image/jpeg"
            with open(local, "rb") as handle:
                images[src] = "data:%s;base64,%s" % (
                    mime,
                    base64.b64encode(handle.read()).decode(),
                )
    print(f"images embedded: {len(images)}", file=sys.stderr)

    groups: dict[str, list[dict]] = {}
    for page in pages:
        groups.setdefault(page["group"], []).append(page)

    nav_items = []
    for key in GROUP_ORDER:
        if key not in groups:
            continue
        items = "".join(
            '<li><a href="#%s" data-nav="%s">%s</a></li>'
            % (p["path"], p["path"], html_mod.escape(p["title"].split("|")[0].strip()))
            for p in groups[key]
        )
        nav_items.append(
            '<details class="nav-group"><summary><span>%s</span>'
            '<span class="count">%d</span></summary><ul>%s</ul></details>'
            % (GROUP_LABELS.get(key, key.title()), len(groups[key]), items)
        )

    payload = [
        {"path": p["path"], "title": p["title"], "desc": p["desc"], "body": p["body"]}
        for p in pages
    ]

    page_html = HTML_TEMPLATE
    page_html = page_html.replace("__THEME_BOOT__", THEME_BOOT)
    page_html = page_html.replace("__CSS__", inline_css())
    page_html = page_html.replace("__SHELL_CSS__", SHELL_CSS)
    page_html = page_html.replace("__SHELL_JS__", SHELL_JS)
    page_html = page_html.replace("__NAV__", "".join(nav_items))
    page_html = page_html.replace("__COUNT__", str(len(pages)))
    # A literal </script> inside the payload would close the tag early, so the
    # closing slash is escaped in the JSON — still valid JSON, inert as HTML.
    pages_json = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    images_json = json.dumps(images).replace("</", "<\\/")
    page_html = page_html.replace("__PAGES__", pages_json)
    page_html = page_html.replace("__IMAGES__", images_json)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    tmp = OUT + ".tmp"
    with open(tmp, "w", encoding="utf-8") as handle:
        handle.write(page_html)
    os.replace(tmp, OUT)

    size_mb = os.path.getsize(OUT) / (1024 * 1024)
    print("written %s — %d pages, %.1f MB" % (OUT, len(pages), size_mb), file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
