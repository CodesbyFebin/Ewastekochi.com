import type { APIRoute } from "astro";
import { clearOverride, setOverride } from "../../../lib/db";
import { isAuthed } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAuthed(cookies)) return redirect("/admin/login/", 303);

  const form = await request.formData();
  const path = String(form.get("path") ?? "");
  const action = String(form.get("action") ?? "save");

  if (!path.startsWith("/")) return redirect("/admin/routes/", 303);

  if (action === "reset") {
    clearOverride(path);
    return redirect("/admin/routes/", 303);
  }

  const indexable = form.get("indexable") === "on" || form.get("indexable") === "true";
  const rawPriority = String(form.get("priority") ?? "");
  const priority = rawPriority === "" ? null : Number(rawPriority);
  setOverride(path, indexable, priority !== null && Number.isFinite(priority) ? priority : null);
  return redirect("/admin/routes/", 303);
};
