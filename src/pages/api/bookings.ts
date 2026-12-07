import type { APIRoute } from "astro";
import { addEvent, addMessage, createBooking, createLead } from "../../lib/db";
import { clean, isPhone, rateLimited } from "../../lib/validate";

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (rateLimited(`booking:${clientAddress}`, 6)) {
    return json({ error: "Too many requests. Please try again in a minute." }, 429);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  // Honeypot: real users never fill this hidden field.
  if (clean(body.company_website, 100)) {
    return json({ error: "Request rejected." }, 400);
  }

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 20);
  const city = clean(body.city, 80);
  const items = clean(body.items, 1000);
  const address = clean(body.address, 500);
  const notes = clean(body.notes, 1000);
  const preferred = clean(body.preferred_date, 10);
  const sourcePath = clean(body.source_path, 200);

  if (!name || !phone || !city || !items) {
    return json({ error: "Name, phone, area and items are required." }, 422);
  }
  if (!isPhone(phone)) {
    return json({ error: "That phone number does not look valid." }, 422);
  }

  const row = createBooking({
    name,
    phone,
    city,
    items,
    address: address || null,
    notes: notes || null,
    preferred_date: preferred || null,
    source_path: sourcePath || null,
  });

  // Bridge into the lead pipeline: the form is a second front door, not a
  // separate inbox. The lead carries the same details and starts as 'new'.
  const lead = createLead({
    name,
    phone,
    area: city,
    address: address || null,
    items_summary: items,
    preferred_date: preferred || null,
    channel: "form",
    source_path: sourcePath || "/",
    status: "new",
    owner_agent: "ananya",
  });
  addMessage(lead.id, "system", `created from the pickup form (booking ${row.reference})`, "ananya");
  addEvent(lead.id, "ananya", "lead_created_form", row.reference);

  return json({ ok: true, reference: row.reference, lead_ref: lead.ref }, 201);
};

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
