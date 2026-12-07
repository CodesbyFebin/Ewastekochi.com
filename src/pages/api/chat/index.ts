import type { APIRoute } from "astro";
import { addMessage, createLead, getLeadByRef, updateLead } from "../../../lib/db";
import { handleMessage, openingMessages, quickRepliesFor } from "../../../lib/chat";
import { addEvent } from "../../../lib/db";
import { rateLimited, clean } from "../../../lib/validate";

export const prerender = false;

const COOKIE = "ek_lead";

export const POST: APIRoute = async ({ request, cookies, clientAddress }) => {
  if (rateLimited(`chat:${clientAddress}`, 40)) {
    return json({ error: "Too many messages. Please wait a moment." }, 429);
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const text = clean(body.text, 1000);
  const geo = body.geo as { lat?: number; lng?: number } | undefined;
  const sourcePath = clean(body.source_path, 200);

  // Resume the conversation from the signed cookie, or open a new one.
  let lead = getLeadByRef(cookies.get(COOKIE)?.value ?? "");

  if (!lead) {
    lead = createLead({
      channel: "webchat",
      source_path: sourcePath || "/",
      status: "new",
      owner_agent: "ananya",
    });
    addEvent(lead.id, "ananya", "conversation_opened", `source ${sourcePath || "/"}`);
    cookies.set(COOKIE, lead.ref, {
      httpOnly: true,
      sameSite: "lax",
      secure: import.meta.env.PROD,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    const opening = openingMessages(lead);
    for (const reply of opening) addMessage(lead.id, "agent", reply.body, reply.agent);

    return json({
      ref: lead.ref,
      replies: opening,
      done: false,
      whatsapp: handoff(lead),
      expects: opening[0]?.expects ?? null,
      quickReplies: quickRepliesFor(lead),
    });
  }

  if (geo && typeof geo.lat === "number" && typeof geo.lng === "number") {
    lead = updateLead(lead.id, { lat: geo.lat, lng: geo.lng });
    addEvent(lead.id, "sneha", "geo_captured", `${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)}`);
  }

  if (!text) {
    const opening = openingMessages(lead);
    return json({ ref: lead.ref, replies: opening, done: false, whatsapp: handoff(lead), expects: opening[0]?.expects ?? null, quickReplies: quickRepliesFor(lead) });
  }

  addMessage(lead.id, "customer", text);
  const turn = handleMessage(lead.id, text);

  return json({
    ref: turn.lead.ref,
    replies: turn.replies,
    done: turn.done,
    whatsapp: turn.whatsapp,
    expects: turn.replies.at(-1)?.expects ?? null,
    quickReplies: quickRepliesFor(turn.lead),
    status: turn.lead.status,
  });
};

function handoff(lead: { ref: string; name: string | null; phone: string | null; area: string | null; items_summary: string | null }): string {
  const lines = [
    `E-waste pickup request ${lead.ref}`,
    lead.name ? `Name: ${lead.name}` : null,
    lead.phone ? `Phone: ${lead.phone}` : null,
    lead.area ? `Area: ${lead.area}` : null,
    lead.items_summary ? `Items: ${lead.items_summary}` : null,
  ].filter(Boolean);
  return `https://wa.me/917500555454?text=${encodeURIComponent(lines.join("\n"))}`;
}

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
