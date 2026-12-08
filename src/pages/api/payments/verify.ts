import type { APIRoute } from "astro";
import { verifySignature } from "../../../lib/payments";
import { updatePaymentStatus } from "../../../lib/db-enterprise";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, dbId } = body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return new Response(JSON.stringify({ error: "Missing fields" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  const ok = verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
  if (!ok) {
    return new Response(JSON.stringify({ error: "Signature mismatch" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  updatePaymentStatus(razorpay_order_id, "paid", razorpay_payment_id);

  return new Response(JSON.stringify({ ok: true, dbId }), {
    headers: { "Content-Type": "application/json" },
  });
};
