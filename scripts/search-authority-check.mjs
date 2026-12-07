import assert from "node:assert/strict";
const base=process.env.TEST_BASE_URL || "http://localhost:4321";
async function get(path,type){const r=await fetch(base+path,{signal:AbortSignal.timeout(30000)});assert.equal(r.status,200,path);assert.match(r.headers.get("content-type")||"",type);return r.text();}
const xml=await get("/ai-sitemap.xml",/xml/);
const feed=await get("/feed.xml",/xml/);
const ai=await get("/ai.txt",/text/);
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.ok(urls.length>0);
assert.equal(new Set(urls).size,urls.length,"duplicate discovery URLs");
for(const url of urls){const u=new URL(url);assert.equal(u.origin,"https://www.ewastekochi.com");assert.ok(!/^\/(api|admin)(\/|$)/.test(u.pathname));}
assert.ok(!xml.includes("<lastmod>"),"Do not invent modification dates");
assert.match(feed,/<rss version="2.0">/);
assert.match(feed,/<item>/);
assert.match(ai,/https:\/\/www\.ewastekochi\.com\/ai-sitemap\.xml/);
console.log("Discovery checks passed:",urls.length,"URLs");
