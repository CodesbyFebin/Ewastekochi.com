// Maps every zero-click query with meaningful impressions to the page built for it.
// Input: the GSC Queries export (kept outside the repo, path via env or default).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { DISPOSAL_ITEMS } from "../src/data/disposal.ts";

const SRC = process.env.GSC_QUERIES ?? "/scratch/work/gsc/ewastekochi.com-Performance-on-Search-2026-12-07/Queries.csv";
if (!existsSync(SRC)) {
  console.error(`GSC export not found at ${SRC}. Set GSC_QUERIES=/path/to/Queries.csv`);
  process.exit(1);
}

const lines = readFileSync(SRC, "utf8").split("\n").slice(1).filter(Boolean);
const rows = lines.map((line) => {
  const cells = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? [];
  const clean = (value) => (value ?? "").replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim();
  return { query: clean(cells[0]), clicks: Number(clean(cells[1])), impressions: Number(clean(cells[2])), position: Number(clean(cells[4])) };
});

// Query → page. Order matters: first match wins.
const RULES = [
  // disposal guides, from the data file
  ...DISPOSAL_ITEMS.flatMap((item) => item.queries.map((q) => ({ match: q.toLowerCase(), path: `/disposal/${item.slug}/`, why: "disposal guide" }))),
  { match: /crt|tube|box tv|television/, path: "/disposal/crt-tv/", why: "CRT guide" },
  { match: /\btv\b|led tv|lcd tv|flat screen|plasma/, path: "/disposal/old-tv/", why: "TV guide" },
  { match: /sell.*tv|tv.*sell|broken tv/, path: "/sell-old-tv/", why: "TV buyback" },
  { match: /tv.*(scrap|price|value)|scrap.*tv/, path: "/old-tv-scrap-value/", why: "TV scrap value" },
  { match: /batter|lithium/, path: "/battery-disposal/", why: "battery disposal" },
  { match: /\bepr\b|producer responsibility/, path: "/epr/what-is-epr/", why: "EPR explainer" },
  { match: /form 6/, path: "/what-is-form-6/", why: "Form 6 record" },
  { match: /recycling cent|local recycling|waste disposal near|collection cent/, path: "/recycling-centres-near-me/", why: "centres near me" },
  { match: /how to recycle electronics|recycle old electronics|recycle electronics/, path: "/wiki/disposal/how-to-recycle-electronics-at-home/", why: "recycling guide" },
  { match: /where to recycle old electronics|where to recycle electronics/, path: "/recycling/", why: "recycling service" },
  { match: /sell.*(electronics|used)|where to sell/, path: "/sell-electronics/", why: "buyback" },
  { match: /donat/, path: "/donate-electronics/", why: "donation" },
  { match: /e.?waste meaning|what is e.?waste|e.?waste examples|items list/, path: "/e-waste/", why: "e-waste explainer" },
  { match: /hard drive|hard disk|hdd|ssd/, path: "/hard-drive-shredding/", why: "drive destruction" },
  { match: /\bitad\b|asset disposition/, path: "/itad/", why: "ITAD" },
  { match: /laptop/, path: "/laptop-recycling/", why: "laptop recycling" },
  { match: /mobile|phone/, path: "/mobile-phone-recycling/", why: "phone recycling" },
  { match: /printer/, path: "/printer-recycling/", why: "printer recycling" },
  { match: /server/, path: "/server-recycling-kochi/", why: "server recycling" },
  { match: /monitor/, path: "/monitor-recycling/", why: "monitor recycling" },
  { match: /air condition|\bac\b/, path: "/air-conditioner-recycling/", why: "AC recycling" },
  { match: /fridge|refrigerator/, path: "/disposal/fridge/", why: "fridge guide" },
  { match: /rules|kspcb|cpcb|compliance/, path: "/epr/", why: "compliance" },
  { match: /recycl|dispos|waste/, path: "/recycling/", why: "recycling service" },
];

const zero = rows.filter((row) => row.clicks === 0 && row.impressions >= 20).sort((a, b) => b.impressions - a.impressions);
const mapped = zero.map((row) => {
  const q = row.query.toLowerCase();
  const rule = RULES.find((r) => (typeof r.match === "string" ? q.includes(r.match) : r.match.test(q)));
  return { ...row, target: rule?.path ?? "", why: rule?.why ?? "unmapped" };
});

const header = "query,impressions,position,target_page,page_type";
const csv = [header, ...mapped.map((r) => [r.query, r.impressions, r.position, r.target, r.why].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
writeFileSync("/scratch/output/query-page-map.csv", csv);

const covered = mapped.filter((r) => r.target);
console.log(`zero-click queries >=20 impressions: ${mapped.length}`);
console.log(`mapped to a page: ${covered.length} (${Math.round((covered.length / mapped.length) * 100)}%)`);
console.log(`impressions covered: ${covered.reduce((n, r) => n + r.impressions, 0).toLocaleString()} of ${mapped.reduce((n, r) => n + r.impressions, 0).toLocaleString()}`);
console.log("unmapped:", mapped.filter((r) => !r.target).slice(0, 8).map((r) => r.query));
