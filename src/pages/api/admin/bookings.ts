import type { APIRoute } from "astro";
import { setBookingStatus } from "../../../lib/db";
import { isAuthed } from "../../../lib/auth";

export const prerender = false;

const ALLOWED = new Set(["new", "contacted", "scheduled", "done", "spam"]);

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAuthed(cookies)) return redirect("/admin/login/", 303);
  const form = await request.formData();
  const id = Number(form.get("id"));
  const status = String(form.get("status") ?? "");
  if (Number.isInteger(id) && ALLOWED.has(status)) setBookingStatus(id, status);
  return redirect("/admin/", 303);
};
