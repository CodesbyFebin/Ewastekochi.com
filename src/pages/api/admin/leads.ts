import type { APIRoute } from "astro";
import { isAuthed } from "../../../lib/auth";
import { addEvent, getLead, listSchedules, updateLead } from "../../../lib/db";
import { approveSchedule, markCollected, proposeAndQueueApproval, rejectSchedule, requestReschedule, scheduleCallback, transition } from "../../../lib/ops";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!isAuthed(cookies)) return redirect("/admin/login/", 303);

  const form = await request.formData();
  const action = String(form.get("action") ?? "");
  const leadId = Number(form.get("lead_id"));
  const back = String(form.get("back") ?? "/admin/leads/");

  if (!Number.isInteger(leadId) || !getLead(leadId)) return redirect(back, 303);

  switch (action) {
    case "approve": {
      const target = resolveScheduleId(form.get("schedule_id"), leadId);
      if (target) approveSchedule(target, "admin");
      break;
    }
    case "reject": {
      const target = resolveScheduleId(form.get("schedule_id"), leadId);
      if (target) rejectSchedule(target, "admin", String(form.get("reason") ?? "rejected by admin"));
      break;
    }
    case "propose":
      try {
        proposeAndQueueApproval(leadId);
      } catch (error) {
        addEvent(leadId, "admin", "propose_failed", (error as Error).message);
      }
      break;
    case "collected":
      markCollected(leadId);
      break;
    case "reschedule":
      requestReschedule(leadId, String(form.get("note") ?? "rescheduled by admin"));
      break;
    case "callback":
      scheduleCallback(leadId, Number(form.get("hours") ?? 4), String(form.get("reason") ?? "admin callback"));
      break;
    case "escalate":
      transition(leadId, "escalated", "admin", String(form.get("reason") ?? "manual escalation"));
      break;
    case "close":
      transition(leadId, "closed_won", "admin", "closed by admin");
      break;
    case "reject_lead":
      transition(leadId, "rejected", "admin", String(form.get("reason") ?? "rejected by admin"));
      break;
    case "note": {
      const note = String(form.get("note") ?? "").slice(0, 1000);
      updateLead(leadId, { notes: note });
      addEvent(leadId, "admin", "note_added", note);
      break;
    }
    default:
      addEvent(leadId, "admin", "unknown_action", action);
  }

  return redirect(back, 303);
};

// Number(null) is 0 and Number.isInteger(0) is true, so an absent schedule_id used
// to resolve to 0 and silently no-op. Presence is checked before conversion.
function resolveScheduleId(raw: FormDataEntryValue | null, leadId: number): number | null {
  if (raw !== null && String(raw).trim() !== "") {
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed > 0) return parsed;
  }
  const pending = listSchedules("proposed").find((row) => row.lead_id === leadId);
  return pending?.id ?? null;
}
