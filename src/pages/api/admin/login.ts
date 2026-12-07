import type { APIRoute } from "astro";
import { checkPassword, setSession } from "../../../lib/auth";
import { rateLimited } from "../../../lib/validate";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, clientAddress, redirect }) => {
  if (rateLimited(`login:${clientAddress}`, 10, 300_000)) {
    return new Response("Too many attempts. Wait five minutes.", { status: 429 });
  }
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  if (!checkPassword(password)) {
    return redirect("/admin/login/?error=1", 303);
  }
  setSession(cookies);
  return redirect("/admin/", 303);
};
