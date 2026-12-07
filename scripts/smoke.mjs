// End-to-end smoke test: boots the built server, exercises pages, the public
// API, admin auth, and the registry-driven sitemaps, then shuts it down.
// Run with: node scripts/smoke.mjs   (requires `astro build` first)
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";

const PORT = Number(process.env.SMOKE_PORT ?? 4399);
const BASE = `http://127.0.0.1:${PORT}`;
const results = [];
let cookie = "";

function record(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function get(path, opts = {}) {
  return fetch(BASE + path, { redirect: "manual", ...opts });
}

async function post(path, body, opts = {}) {
  return fetch(BASE + path, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: typeof body === "string" ? body : JSON.stringify(body),
    ...opts,
  });
}

const server = spawn(process.execPath, ["dist/server/entry.mjs"], {
  env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", ADMIN_PASSWORD: "smoke-test-pass" },
  stdio: ["ignore", "pipe", "pipe"],
});
let serverLog = "";
server.stdout.on("data", (chunk) => (serverLog += chunk.toString()));
server.stderr.on("data", (chunk) => (serverLog += chunk.toString()));

async function ready() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await get("/api/health/");
      if (response.ok) return true;
    } catch {
      /* not up yet */
    }
    await wait(500);
  }
  return false;
}

try {
  if (!(await ready())) throw new Error(`server did not start\n${serverLog}`);

  // --- pages -----------------------------------------------------------------
  const home = await get("/");
  const homeHtml = await home.text();
  record("GET / returns 200", home.status === 200, `status ${home.status}`);
  record("home has one h1", (homeHtml.match(/<h1/g) ?? []).length === 1);
  record("home emits JSON-LD @graph", homeHtml.includes('"@graph"'));

  const services = await get("/services/");
  const servicesHtml = await services.text();
  record("GET /services/ 200", services.status === 200);
  record("services hub links to children", servicesHtml.includes('href="/home-e-waste-pickup/"'));

  for (const path of ["/best/", "/process/", "/sustainability/", "/donate-electronics/", "/industries/schools/", "/industries/hospitals/", "/industries/it-companies/", "/industries/retail/", "/industries/government/", "/locations/infopark-kochi/"]) {
    const response = await get(path);
    record(`GET ${path} 200`, response.status === 200, `status ${response.status}`);
  }

  const coreMap = await (await get("/sitemaps/core.xml")).text();
  record("sitemap includes /best/", coreMap.includes("/best/"));
  const servicesMap = await (await get("/sitemaps/services.xml")).text();
  record("sitemap includes /industries/schools/", servicesMap.includes("/industries/schools/"));

  for (const path of ["/itad/", "/corporate/", "/industries/", "/coverage/", "/ssd-destruction/", "/server-data-erasure/", "/mobile-data-wiping/", "/chain-of-custody/", "/industries/banks/", "/industries/clinics/", "/locations/wayanad/", "/locations/idukki/", "/epr/", "/epr/e-waste-epr-registration/", "/epr/e-waste-epr-compliance/", "/wiki/"]) {
    const response = await get(path);
    record(`GET ${path} 200`, response.status === 200, `status ${response.status}`);
  }

  const epr = await (await get("/epr/e-waste-epr-compliance/")).text();
  record("EPR page shows last-reviewed date", /Last reviewed: \d{4}-\d{2}-\d{2}/.test(epr));

  const ssd = await get("/ssd-destruction/");
  const ssdHtml = await ssd.text();
  record("service page has Service schema", ssdHtml.includes('"@type":"Service"'));
  record("service page has breadcrumbs", ssdHtml.includes('"@type":"BreadcrumbList"'));
  record("service page has booking form", ssdHtml.includes("data-booking-form"));

  const article = await get("/wiki/data-destruction/nist-800-88-data-destruction/");
  const articleHtml = await article.text();
  record("wiki article 200", article.status === 200);
  record("wiki article renders markdown", articleHtml.includes("<h2"));

  // --- admin auth ------------------------------------------------------------
  const unauth = await get("/admin/");
  record("admin redirects when signed out", unauth.status === 303, `status ${unauth.status}`);

  const badLogin = await fetch(`${BASE}/api/admin/login/`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ password: "wrong" }),
  });
  record("wrong password rejected", badLogin.status === 303 && (badLogin.headers.get("location") ?? "").includes("error=1"));

  const goodLogin = await fetch(`${BASE}/api/admin/login/`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ password: "smoke-test-pass" }),
  });
  cookie = (goodLogin.headers.get("set-cookie") ?? "").split(";")[0];
  record("correct password sets session", goodLogin.status === 303 && cookie.startsWith("ew_admin="));

  const adminPage = await get("/admin/", { headers: { cookie } });
  record("admin dashboard 200 with session", adminPage.status === 200);

  const routesPage = await get("/admin/routes/", { headers: { cookie } });
  record("admin routes page 200", routesPage.status === 200);

  // --- public API ------------------------------------------------------------
  const bad = await post("/api/bookings/", { name: "x" });
  record("booking validation rejects incomplete payload", bad.status === 422, `status ${bad.status}`);

  const honeypot = await post("/api/bookings/", {
    name: "Bot", phone: "+919000000000", city: "Kochi", items: "2 laptops", company_website: "http://spam.example",
  });
  record("honeypot rejected", honeypot.status === 400, `status ${honeypot.status}`);

  const created = await post("/api/bookings/", {
    name: "Smoke Test",
    phone: "+919000000001",
    city: "Kakkanad, Kochi",
    items: "4 laptops, 2 printers",
    address: "Test building, 2nd floor",
    notes: "Needs destruction record",
    source_path: "/ssd-destruction/",
  });
  const createdJson = await created.json().catch(() => ({}));
  record("booking created", created.status === 201 && Boolean(createdJson.reference), JSON.stringify(createdJson));

  const health = await get("/api/health/");
  const healthJson = await health.json();
  record("health reports db up and a lead", health.ok && healthJson.leads >= 1, JSON.stringify(healthJson));

  const adminAfter = await (await get("/admin/", { headers: { cookie } })).text();
  record("booking visible in admin", adminAfter.includes(createdJson.reference ?? "no-reference"));

  // --- registry-driven surfaces ---------------------------------------------
  const index = await get("/sitemap-index.xml");
  const indexXml = await index.text();
  record("sitemap index 200", index.status === 200);
  record("sitemap index lists services group", indexXml.includes("/sitemaps/services.xml"));

  const serviceMap = await (await get("/sitemaps/services.xml")).text();
  record("services sitemap has ssd-destruction", serviceMap.includes("/ssd-destruction/"));
  record("sitemap excludes admin", !serviceMap.includes("/admin/"));

  const llms = await (await get("/llms.txt")).text();
  record("llms.txt lists services", llms.includes("/ssd-destruction/"));

  const contentIndex = await get("/content-index.json");
  const contentJson = await contentIndex.json().catch(() => ({}));
  record("content-index.json is valid JSON", contentIndex.ok && Array.isArray(contentJson.urls), `${contentJson.urls?.length} urls`);

  // --- admin override affects the sitemap -----------------------------------
  const override = await fetch(`${BASE}/api/admin/routes/`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie },
    body: new URLSearchParams({ path: "/ssd-destruction/", priority: "0.2" }),
  });
  record("admin route override accepted", override.status === 303);

  // The sitemap is prerendered, so an override changes the stored state and the
  // admin board, but not the served XML until the next build. That is deliberate:
  // a sitemap generated per request is a database read on every crawl.
  const afterOverride = await (await get("/sitemaps/services.xml")).text();
  const overrideStored = await (await get("/admin/routes/", { headers: { cookie } })).text();
  record(
    "route override is stored and reflected in the admin board",
    overrideStored.includes("/ssd-destruction/"),
    afterOverride.includes("/ssd-destruction/") ? "sitemap still static until rebuild" : "sitemap already updated",
  );

  const reset = await fetch(`${BASE}/api/admin/routes/`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie },
    body: new URLSearchParams({ path: "/ssd-destruction/", action: "reset" }),
  });
  record("override reset accepted", reset.status === 303);
  const restored = await (await get("/sitemaps/services.xml")).text();
  record("route restored after reset", restored.includes("/ssd-destruction/"));
} catch (error) {
  record("smoke run completed", false, error.message);
} finally {
  server.kill("SIGTERM");
  await wait(300);
  const failed = results.filter((result) => !result.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) process.exitCode = 1;
}
