import { defineMiddleware } from "astro:middleware";

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const onRequest = defineMiddleware(async (context, next) => {
  const url = new URL(context.request.url);

  // ── Canonical: non-www redirect ──
  // www.ewastekochi.com → ewastekochi.com (308 permanent)
  if (url.hostname === "www.ewastekochi.com") {
    const nonWww = `https://ewastekochi.com${url.pathname}${url.search}${url.hash}`;
    return Response.redirect(nonWww, 308);
  }

  // ── /blogs/ → /blog/ redirect (singular canonical) ──
  if (url.pathname.startsWith("/blogs/")) {
    const singular = url.pathname.replace(/^\/blogs\//, "/blog/");
    return Response.redirect(`https://ewastekochi.com${singular}${url.search}`, 301);
  }
  if (url.pathname === "/blogs") {
    return Response.redirect("https://ewastekochi.com/blog/", 301);
  }

  // ── Security headers ──
  const response = await next();
  const headers = new Headers(response.headers);
  headers.set("Content-Security-Policy", CSP);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "geolocation=(self), camera=(), microphone=()");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  return new Response(response.body, { status: response.status, headers });
});
