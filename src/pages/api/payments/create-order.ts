import type { APIRoute } from "astro";
import { createOrder, isRazorpayConfigured } from "../../../lib/payments";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const amountPaise = Number(body.amountPaise);
  const leadId = body.leadId ? Number(body.leadId) : null;

  if (!amountPaise || amountPaise < 100) {
    return new Response(JSON.stringify({ error: "amountPaise must be >= 100" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const order = await createOrder(amountPaise, leadId, `lead_${leadId ?? "anon"}`);
    return new Response(JSON.stringify({
      id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      dbId: order.dbId,
      stub: order.stub,
      keyId: isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : null,
    }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
};
