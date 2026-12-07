import type { APIRoute } from "astro";
import { submitNps, getNpsSurvey } from "../../lib/db-enterprise";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const token = body.token;
  const score = Number(body.score);
  const feedback = body.feedback ?? null;

  if (!token || isNaN(score) || score < 0 || score > 10) {
    return new Response(JSON.stringify({ error: "token and score (0-10) required" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  const survey = submitNps(token, score, feedback);
  if (!survey) {
    return new Response(JSON.stringify({ error: "Invalid or already submitted token" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({
    ok: true,
    score: survey.score,
    category: survey.category,
  }), {
    headers: { "Content-Type": "application/json" },
  });
};
