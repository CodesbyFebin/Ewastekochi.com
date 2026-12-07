// Minimal signed-cookie session for the admin area. No user table: one shared
// password (ADMIN_PASSWORD) and HMAC-signed tokens, which is proportionate for
// a single-operator dashboard. Swap for real accounts before multi-user use.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { AstroCookies } from "astro";

export const COOKIE_NAME = "ew_admin";
const MAX_AGE_SECONDS = 60 * 60 * 8;

function secret(): string {
  return process.env.SESSION_SECRET ?? "dev-only-insecure-secret-change-me";
}

function password(): string {
  return process.env.ADMIN_PASSWORD ?? "ewaste-admin";
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export function checkPassword(input: string): boolean {
  const expected = Buffer.from(password());
  const given = Buffer.from(input ?? "");
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

export function issueToken(): string {
  const expires = Date.now() + MAX_AGE_SECONDS * 1000;
  const payload = `admin.${expires}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [scope, expires, signature] = parts;
  const payload = `${scope}.${expires}`;
  const expected = sign(payload);
  if (signature.length !== expected.length) return false;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
  return Number(expires) > Date.now();
}

export function isAuthed(cookies: AstroCookies): boolean {
  return verifyToken(cookies.get(COOKIE_NAME)?.value);
}

export function setSession(cookies: AstroCookies): void {
  cookies.set(COOKIE_NAME, issueToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: import.meta.env.PROD,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export function clearSession(cookies: AstroCookies): void {
  cookies.delete(COOKIE_NAME, { path: "/" });
}
