import type { APIRoute } from "astro";
import { createLead } from "../../lib/db";
import { clean, isEmail, isPhone, rateLimited } from "../../lib/validate";

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (rateLimited(`lead:${clientAddress}`, 6)) {
    return json({ error: "Too many requests. Please try again in a minute." }, 429);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  if (clean(body.company_website, 100)) return json({ error: "Request rejected." }, 400);

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 20);
  const email = clean(body.email, 160);
  const message = clean(body.message, 2000);
  const sourcePath = clean(body.source_path, 200);

  if (!name || !phone || !message) {
    return json({ error: "Name, phone and message are required." }, 422);
  }
  if (!isPhone(phone)) return json({ error: "That phone number does not look valid." }, 422);
  if (!isEmail(email)) return json({ error: "That email address does not look valid." }, 422);

  const row = createLead({ name, phone, email: email || null, message, source_path: sourcePath || null });
  return json({ ok: true, id: row.id }, 201);
};

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
