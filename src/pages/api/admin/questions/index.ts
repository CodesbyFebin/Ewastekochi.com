import type { APIRoute } from "astro";
import { isAuthed } from "../../../../lib/auth";
import { setQuestionStatus } from "../../../../lib/db";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAuthed(cookies)) return redirect("/admin/login/", 303);
  const form = await request.formData();
  const id = Number(form.get("id"));
  const action = String(form.get("action") ?? "");
  const back = String(form.get("back") ?? "/admin/questions/");
  if (Number.isInteger(id) && id > 0) {
    if (action === "publish") setQuestionStatus(id, "published");
    if (action === "reject") setQuestionStatus(id, "rejected");
  }
  return redirect(back, 303);
};
