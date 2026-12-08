import type { APIRoute } from "astro";
import { createNpsSurvey } from "../../../lib/db-enterprise";
import { getLead } from "../../../lib/db";

export const prerender = false;

// POST — create NPS survey for a lead and return the survey URL
export const POST: APIRoute = async ({ request, cookies }) => {
  const body = await request.json().catch(() => ({}));
  const leadId = Number(body.leadId);
  if (!leadId) {
    return new Response(JSON.stringify({ error: "leadId required" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  const lead = getLead(leadId);
  if (!lead) {
    return new Response(JSON.stringify({ error: "Lead not found" }), {
      status: 404, headers: { "Content-Type": "application/json" },
    });
  }

  const survey = createNpsSurvey(leadId, lead.phone ?? "");
  const url = `https://www.ewastekochi.com/nps/${survey.token}`;

  return new Response(JSON.stringify({ ok: true, token: survey.token, url }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
};
