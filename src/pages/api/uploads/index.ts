import type { APIRoute } from "astro";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { randomBytes } from "node:crypto";
import { addImage, addMessage, getLeadByRef, listImages } from "../../../lib/db";
import { addEvent } from "../../../lib/db";

export const prerender = false;

const COOKIE = "ek_lead";
const MAX_BYTES = 6 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/heic", "heic"],
]);

export const POST: APIRoute = async ({ request, cookies }) => {
  const lead = getLeadByRef(cookies.get(COOKIE)?.value ?? "");
  if (!lead) return json({ error: "Start the conversation first." }, 409);

  const form = await request.formData().catch(() => null);
  if (!form) return json({ error: "Expected multipart form data." }, 400);

  const file = form.get("file");
  if (!(file instanceof File)) return json({ error: "No file received." }, 422);

  const extension = ALLOWED.get(file.type);
  if (!extension) return json({ error: "Only JPEG, PNG, WebP or HEIC images." }, 415);
  if (file.size > MAX_BYTES) return json({ error: "Image is larger than 6 MB." }, 413);

  const dir = resolve(process.env.UPLOAD_DIR ?? "./data/uploads");
  mkdirSync(dir, { recursive: true });
  const filename = `${lead.ref}-${randomBytes(4).toString("hex")}.${extension}`;
  writeFileSync(join(dir, filename), Buffer.from(await file.arrayBuffer()));

  addImage(lead.id, filename, file.type, file.size);
  addEvent(lead.id, "faizal", "photo_received", `${filename} (${Math.round(file.size / 1024)} KB)`);
  addMessage(lead.id, "system", `photo attached: ${filename}`, "faizal");

  return json({ ok: true, filename, count: listImages(lead.id).length }, 201);
};

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
