import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { join, resolve, basename } from "node:path";
import { isAuthed } from "../../../../lib/auth";

export const prerender = false;

// Customer photos are personal data, so they are served only to a signed-in
// admin. A query parameter is used instead of a path segment because the file
// names carry extensions and this site enforces trailing slashes.
export const GET: APIRoute = async ({ url, cookies }) => {
  if (!isAuthed(cookies)) return new Response("Not authorised", { status: 401 });

  const name = basename(url.searchParams.get("f") ?? "");
  if (!name || !/^[A-Za-z0-9._-]+$/.test(name)) return new Response("Bad request", { status: 400 });

  const dir = resolve(process.env.UPLOAD_DIR ?? "./data/uploads");
  try {
    const bytes = readFileSync(join(dir, name));
    const type = name.endsWith(".png") ? "image/png" : name.endsWith(".webp") ? "image/webp" : name.endsWith(".heic") ? "image/heic" : "image/jpeg";
    return new Response(bytes, { headers: { "content-type": type, "cache-control": "private, max-age=60" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
