import type { APIRoute } from "astro";
import { isAuthed } from "../../../../lib/auth";
import { sweep } from "../../../../lib/ops";
import { addEvent } from "../../../../lib/db";

export const prerender = false;

// SLA enforcement. Call from cron every few minutes:
//   curl -X POST -H "x-sweep-token: $SWEEP_TOKEN" https://…/api/ops/sweep/
export const POST: APIRoute = async ({ request, cookies }) => {
  const token = process.env.SWEEP_TOKEN;
  const authorised = isAuthed(cookies) || (token ? request.headers.get("x-sweep-token") === token : false);
  if (!authorised) return json({ error: "unauthorised" }, 401);

  const result = sweep();
  addEvent(null, "sarath", "sweep_run", `${result.examined} overdue, ${result.actions.length} actions`);
  return json(result);
};

export const GET: APIRoute = async ({ cookies }) => {
  if (!isAuthed(cookies)) return json({ error: "unauthorised" }, 401);
  return json({ hint: "POST to run the sweep", auth: "admin cookie or x-sweep-token header" });
};

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
