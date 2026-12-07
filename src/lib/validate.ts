// Input validation + a tiny in-memory rate limit. Both are deliberately blunt:
// they stop form spam and junk rows, not a determined attacker. Put a real WAF
// or upstream rate limit in front of this before high-traffic use.
const hits = new Map<string, number[]>();

export function rateLimited(key: string, limit = 8, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}

export function clean(value: unknown, max: number): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function isPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

export function isEmail(value: string): boolean {
  return value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
