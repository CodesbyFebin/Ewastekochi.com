// The single seam where a language model could be added.
//
// Today `interpret()` is rule-based (see src/lib/chat.ts). Nothing else in the
// pipeline depends on how an inbound message was understood: the interview, the
// completeness gate, the approval step and the SLAs all work off stored fields.
// That is deliberate — swapping in a model must not be able to skip a field,
// invent a price or bypass admin approval.
//
// To add a model:
//   1. Set LLM_API_KEY (and LLM_MODEL) in the environment.
//   2. Implement `interpret()` below to call the provider.
//   3. Keep returning the same shape, and keep `guardrails()` in the path — it is
//      what stops a model from promising a price or a slot that nobody approved.
export interface Interpretation {
  /** Free-text reply to show the customer. */
  reply?: string;
  /** Field updates the model believes it extracted. Validated before use. */
  fields?: Partial<Record<"name" | "phone" | "area" | "items" | "preferred_date", string>>;
  /** Escalate to a human. */
  human?: boolean;
}

export function modelConfigured(): boolean {
  return Boolean(process.env.LLM_API_KEY);
}

export async function interpret(_message: string, _context: unknown): Promise<Interpretation | null> {
  // No model wired up: the deterministic engine in chat.ts handles everything.
  return null;
}

const BANNED = [
  /\b(guarantee|guaranteed)\b/i,
  /\b\d+\s*(rs|inr|₹)\b/i, // no invented prices
  /\bcertified\b/i, // no certification claims in chat
];

/** Applies to model output only. Rule-based replies are already approved copy. */
export function guardrails(reply: string): { ok: boolean; reason?: string } {
  for (const pattern of BANNED) {
    if (pattern.test(reply)) return { ok: false, reason: `blocked pattern ${pattern}` };
  }
  if (reply.length > 800) return { ok: false, reason: "reply too long" };
  return { ok: true };
}
