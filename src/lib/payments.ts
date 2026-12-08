// Razorpay payment integration.
// Creates orders, verifies signatures, handles webhooks.
// Falls back to stub mode (no real payment) when RAZORPAY_KEY_ID is unset.

import { createPayment, updatePaymentStatus } from "./db-enterprise";

function getKeyId(): string | null {
  return process.env.RAZORPAY_KEY_ID ?? null;
}

function getKeySecret(): string {
  return process.env.RAZORPAY_KEY_SECRET ?? "";
}

export function isRazorpayConfigured(): boolean {
  return getKeyId() !== null;
}

export async function createOrder(amountPaise: number, leadId: number | null, receipt: string): Promise<{
  orderId: string; amount: number; currency: string; dbId: number; stub: boolean;
}> {
  const keyId = getKeyId();

  if (!keyId) {
    // Dev stub — pretend order created, mark as paid immediately
    const stubId = `stub_${Date.now()}`;
    const payment = createPayment(leadId, amountPaise, stubId);
    updatePaymentStatus(stubId, "paid", `stub_pay_${Date.now()}`);
    return { orderId: stubId, amount: amountPaise, currency: "INR", dbId: payment.id, stub: true };
  }

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Basic " + Buffer.from(`${keyId}:${getKeySecret()}`).toString("base64"),
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: receipt.slice(0, 40),
      notes: { lead_id: String(leadId ?? "") },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Razorpay order creation failed: ${err}`);
  }

  const order = await res.json() as { id: string; amount: number; currency: string };
  const payment = createPayment(leadId, amountPaise, order.id);

  return { orderId: order.id, amount: order.amount, currency: order.currency, dbId: payment.id, stub: false };
}

import { createHmac } from "node:crypto";

export function verifySignature(orderId: string, paymentId: string, signature: string): boolean {
  const expected = createHmac("sha256", getKeySecret())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
}

export function verifyWebhookSignature(body: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  return expected === signature;
}
