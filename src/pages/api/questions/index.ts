import type { APIRoute } from "astro";
import { createQuestion, listQuestions } from "../../../lib/db";
import { clean, rateLimited } from "../../../lib/validate";

export const prerender = false;

// Public: submit a question. Stored as pending — nothing appears on the site
// until the team approves it.
export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (rateLimited(`question:${clientAddress}`, 4, 600_000)) {
    return json({ error: "Too many submissions. Please try again later." }, 429);
  }
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }

  const body = clean(payload.body, 1200);
  const area = clean(payload.area, 60);
  if (!body || body.length < 10) return json({ error: "Please write a little more." }, 422);
  if (!area) return json({ error: "Please add your area." }, 422);

  const id = createQuestion({
    name: clean(payload.name, 60) || undefined,
    area,
    item: clean(payload.item, 80) || undefined,
    body,
    consent: payload.consent === true,
    sourcePath: clean(payload.sourcePath, 200) || undefined,
  });

  return json({ ok: true, id }, 201);
};

// Public: read published questions for one page.
export const GET: APIRoute = async ({ url }) => {
  const path = url.searchParams.get("path") ?? "";
  const published = listQuestions("published")
    .filter((row) => (path ? row.source_path === path : true))
    .slice(0, 8)
    .map((row) => ({
      q: row.body.length > 140 ? `${row.body.slice(0, 140)}…` : row.body,
      a: "Answered by the team — call 75005 55454 or message on WhatsApp for the full reply.",
      name: row.consent ? row.name : null,
      area: row.area,
    }));
  return json({ questions: published });
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
