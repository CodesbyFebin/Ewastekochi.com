import type { APIRoute } from "astro";
import { addEvent, addMessage, createLead, getLeadByPhone } from "../../../../lib/db";
import { handleMessage } from "../../../../lib/chat";

export const prerender = false;

// Inbound WhatsApp. Two shapes accepted:
//   1. WhatsApp Cloud API webhook (entry[].changes[].value.messages[])
//   2. A flat test payload: { from: "+919000000000", text: "..." }
// A reply from a number with no lead opens one, so inbound WhatsApp traffic is
// caught by the same pipeline as web chat.
export const POST: APIRoute = async ({ request }) => {
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (token && request.headers.get("x-webhook-token") !== token) {
    return json({ error: "unauthorised" }, 401);
  }

  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!payload) return json({ error: "invalid json" }, 400);

  const extracted = extract(payload);
  if (!extracted) return json({ ok: true, ignored: "no message in payload" });

  const { from, text } = extracted;
  let lead = getLeadByPhone(from);

  if (!lead) {
    lead = createLead({
      phone: from,
      channel: "whatsapp",
      status: "new",
      owner_agent: "ananya",
      source_path: "/whatsapp/",
    });
    addEvent(lead.id, "ananya", "lead_created_whatsapp", from);
  }

  addMessage(lead.id, "customer", text, "customer");
  const turn = handleMessage(lead.id, text);

  return json({
    ok: true,
    ref: turn.lead.ref,
    status: turn.lead.status,
    replies: turn.replies.map((reply) => ({ agent: reply.agent, body: reply.body })),
  });
};

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (mode === "subscribe" && token && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
};

function extract(payload: Record<string, unknown>): { from: string; text: string } | null {
  if (typeof payload.from === "string" && typeof payload.text === "string") {
    return { from: payload.from, text: payload.text };
  }
  const entries = payload.entry as Array<Record<string, unknown>> | undefined;
  const changes = entries?.[0]?.changes as Array<Record<string, unknown>> | undefined;
  const value = changes?.[0]?.value as Record<string, unknown> | undefined;
  const messages = value?.messages as Array<Record<string, unknown>> | undefined;
  const first = messages?.[0];
  if (first && typeof first.from === "string") {
    const body = (first.text as { body?: string } | undefined)?.body;
    return { from: first.from, text: String(body ?? "") };
  }
  return null;
}

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
