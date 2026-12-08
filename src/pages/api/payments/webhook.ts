import type { APIRoute } from "astro";
import { verifyWebhookSignature } from "../../../lib/payments";
import { updatePaymentStatus } from "../../../lib/db-enterprise";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  if (!verifyWebhookSignature(body, signature)) {
    return new Response("Invalid signature", { status: 400 });
  }

  const event = JSON.parse(body);
  const payment = event.payload?.payment?.entity;
  const orderId = event.payload?.order?.entity?.id;

  if (payment && orderId) {
    updatePaymentStatus(orderId, "paid", payment.id);
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
};
