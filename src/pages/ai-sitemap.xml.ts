import type { APIRoute } from "astro";
import { effectiveRoutes } from "../lib/registry";
import { SITE_URL } from "../data/site";
export const prerender = false;
const esc = (s: string) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
const routes = () => [...new Map(effectiveRoutes().filter(r => !r.status || r.status === "published").map(r => [r.path,r])).values()];
export const GET: APIRoute = () => new Response('<?xml version="1.0" encoding="UTF-8"?><aisitemap xmlns="https://www.ewastekochi.com/ai-sitemap-schema">'+routes().map(r=>'<page><loc>'+esc(new URL(r.path,SITE_URL).href)+'</loc><title>'+esc(r.title)+'</title><description>'+esc(r.description)+'</description><type>'+esc(r.type)+'</type><language>'+esc(r.lang)+'</language></page>').join("")+'</aisitemap>',{headers:{"Content-Type":"application/xml; charset=utf-8"}});
