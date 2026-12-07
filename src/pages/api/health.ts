import type { APIRoute } from "astro";
import { pipelineMetrics } from "../../lib/db";
import { modelConfigured } from "../../lib/ai";

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    const metrics = pipelineMetrics();
    return new Response(
      JSON.stringify({
        ok: true,
        db: "up",
        leads: metrics.total,
        pendingApprovals: metrics.pendingApprovals,
        slaBreaches: metrics.slaBreaches,
        openCallbacks: metrics.openCallbacks,
        images: metrics.images,
        model: modelConfigured() ? "configured" : "rules-only",
      }),
      { headers: { "content-type": "application/json" } },
    );
  } catch (error) {
    return new Response(JSON.stringify({ ok: false, db: "down", error: (error as Error).message }), {
      status: 503,
      headers: { "content-type": "application/json" },
    });
  }
};
