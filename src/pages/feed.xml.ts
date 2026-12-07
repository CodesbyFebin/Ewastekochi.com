import type { APIRoute } from "astro";
import { effectiveRoutes } from "../lib/registry";
import { SITE_URL } from "../data/site";
export const prerender = false;
const esc = (s: string) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
const routes = () => [...new Map(effectiveRoutes().filter(r => !r.status || r.status === "published").map(r => [r.path,r])).values()];
export const GET: APIRoute = () => new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Ewaste Kochi Blog</title><link>'+esc(new URL("/blog/",SITE_URL).href)+'</link><description>Electronics recycling and IT asset disposal guides</description><language>en-IN</language>'+routes().filter(r=>r.sitemapGroup==="blog" && r.path!=="/blog/").map(r=>{const u=esc(new URL(r.path,SITE_URL).href);return '<item><title>'+esc(r.title)+'</title><link>'+u+'</link><guid>'+u+'</guid><description>'+esc(r.description)+'</description></item>'}).join("")+'</channel></rss>',{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}});
