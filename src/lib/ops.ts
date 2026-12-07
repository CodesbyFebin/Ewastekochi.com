// The lead pipeline: states, owners, deadlines and overdue actions.
//
// Design rule for "no gap and no loop": every lead is in exactly one state, every
// state names one owner agent, one deadline and one overdue action, and every
// transition is written to the events table. A lead can only be closed by a state
// with no next action (collected, closed_won, rejected), so nothing can silently
// sit between two people.
import {
  addEvent,
  createCallback,
  createSchedule,
  getLead,
  listSchedules,
  overdueLeads,
  setScheduleStatus,
  updateLead,
  addMessage,
  type LeadRow,
} from "./db";

export const STATES = [
  "new",
  "qualifying",
  "needs_info",
  "qualified",
  "schedule_proposed",
  "approved",
  "scheduled",
  "reschedule_requested",
  "callback_due",
  "unresponsive",
  "escalated",
  "collected",
  "closed_won",
  "rejected",
] as const;

export type LeadState = (typeof STATES)[number];

interface StatePolicy {
  owner: string;
  /** Minutes allowed before the overdue action runs. */
  slaMinutes: number | null;
  /** Human description of what the owner owes in this state. */
  owes: string;
  overdue?: "nudge" | "escalate" | "callback" | "reject" | "none";
  terminal?: boolean;
}

export const POLICY: Record<LeadState, StatePolicy> = {
  new: { owner: "ananya", slaMinutes: 5, owes: "Greet, capture name and phone, open the conversation", overdue: "nudge" },
  qualifying: { owner: "megha", slaMinutes: 30, owes: "Item list, area, data-bearing devices, preferred date", overdue: "nudge" },
  needs_info: { owner: "megha", slaMinutes: 1440, owes: "Customer owes missing details", overdue: "escalate" },
  qualified: { owner: "vishnu", slaMinutes: 60, owes: "Propose a pickup slot and send it for approval", overdue: "escalate" },
  schedule_proposed: { owner: "admin", slaMinutes: 720, owes: "Admin approves or rejects the proposed slot", overdue: "escalate" },
  approved: { owner: "sneha", slaMinutes: 120, owes: "Confirm the slot to the customer on WhatsApp", overdue: "nudge" },
  scheduled: { owner: "sneha", slaMinutes: 2880, owes: "Pickup runs; mark collected or missed", overdue: "callback" },
  reschedule_requested: { owner: "vishnu", slaMinutes: 120, owes: "Offer a new slot and re-submit for approval", overdue: "escalate" },
  callback_due: { owner: "disha", slaMinutes: 120, owes: "Call the customer back", overdue: "escalate" },
  unresponsive: { owner: "rohit", slaMinutes: 1440, owes: "One more nudge, then a callback", overdue: "callback" },
  escalated: { owner: "admin", slaMinutes: 240, owes: "A human decision", overdue: "none" },
  collected: { owner: "nandana", slaMinutes: 480, owes: "Issue the destruction / disposal record", overdue: "nudge" },
  closed_won: { owner: "rohit", slaMinutes: null, owes: "Referral and review ask", terminal: true },
  rejected: { owner: "aditya", slaMinutes: null, owes: "Nothing — spam, duplicate or out of scope", terminal: true },
};

const ALLOWED: Record<LeadState, LeadState[]> = {
  new: ["qualifying", "needs_info", "rejected", "escalated"],
  qualifying: ["qualified", "needs_info", "unresponsive", "rejected", "escalated"],
  needs_info: ["qualifying", "unresponsive", "callback_due", "rejected", "escalated"],
  qualified: ["schedule_proposed", "needs_info", "escalated", "rejected"],
  schedule_proposed: ["approved", "qualified", "escalated", "rejected"],
  approved: ["scheduled", "reschedule_requested", "escalated"],
  scheduled: ["collected", "reschedule_requested", "callback_due", "escalated"],
  reschedule_requested: ["schedule_proposed", "scheduled", "escalated"],
  callback_due: ["qualifying", "unresponsive", "escalated", "rejected"],
  unresponsive: ["callback_due", "escalated", "rejected"],
  escalated: ["qualifying", "qualified", "schedule_proposed", "callback_due", "rejected", "closed_won"],
  collected: ["closed_won", "escalated", "callback_due"],
  closed_won: [],
  rejected: [],
};

export function canTransition(from: LeadState, to: LeadState): boolean {
  return (ALLOWED[from] ?? []).includes(to);
}

export function completeness(lead: LeadRow): { score: number; missing: string[] } {
  const checks: [string, boolean][] = [
    ["name", Boolean(lead.name && lead.name.trim().length > 1)],
    ["phone", Boolean(lead.phone && lead.phone.replace(/\D/g, "").length >= 8)],
    ["area", Boolean(lead.area && lead.area.trim().length > 1)],
    ["item list", Boolean(lead.items_summary && lead.items_summary.trim().length > 2)],
    ["preferred date", Boolean(lead.preferred_date)],
    ["consent", lead.consent === 1],
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
  return { score: Math.round(((checks.length - missing.length) / checks.length) * 100), missing };
}

/** The Quality Controller gate: no lead reaches scheduling with gaps. */
export function canSchedule(lead: LeadRow): { ok: boolean; missing: string[] } {
  const { missing } = completeness(lead);
  const blocking = missing.filter((field) => field !== "preferred date");
  return { ok: blocking.length === 0, missing };
}

export function zoneForArea(area: string | null): string {
  const value = (area ?? "").toLowerCase();
  if (!value) return "unknown";
  const core = ["kakkanad", "edappally", "kalamassery", "vyttila", "thrippunithura", "palarivattom", "kadavanthra", "kaloor", "fort kochi", "infopark", "smartcity", "maradu", "thrikkakara", "aluva", "kochi", "ernakulam"];
  if (core.some((zone) => value.includes(zone))) return "kochi-core";
  const district = ["angamaly", "perumbavoor", "muvattupuzha", "kothamangalam", "north paravur", "willingdon"];
  if (district.some((zone) => value.includes(zone))) return "ernakulam-district";
  return "out-of-district";
}

/** Indicative only — the confirmed figure is set at inspection. */
export function valueBand(items: string | null): string {
  const text = (items ?? "").toLowerCase();
  const count = Number(text.match(/(\d+)\s*(laptop|desktop|phone|monitor|printer|server|ups)/)?.[1] ?? 0);
  if (!text) return "unknown";
  if (/\b(server|rack|san|storage array)\b/.test(text)) return "quote after inspection (server-class hardware)";
  if (count >= 10) return "bulk lot — indicative band set after count and condition check";
  if (/\b(laptop|desktop|phone|tablet)\b/.test(text)) return "condition-based buyback possible (working devices only)";
  return "recycling only — no buyback expected";
}

function deadline(minutes: number | null): string | null {
  if (minutes === null) return null;
  return new Date(Date.now() + minutes * 60_000).toISOString().slice(0, 19).replace("T", " ");
}

/** Next weekday slot for a zone, two days out by default. */
export function proposeSlot(zone: string, fromDate?: string): { slot_date: string; slot_window: string } {
  const base = fromDate ? new Date(`${fromDate}T09:00:00Z`) : new Date();
  base.setUTCDate(base.getUTCDate() + (zone === "out-of-district" ? 4 : 2));
  while (base.getUTCDay() === 0) base.setUTCDate(base.getUTCDate() + 1);
  const slot_date = base.toISOString().slice(0, 10);
  const slot_window = zone === "out-of-district" ? "full-day window (route trip)" : "10:00–13:00";
  return { slot_date, slot_window };
}

export function transition(
  leadId: number,
  to: LeadState,
  actor: string,
  reason: string,
  patch: Partial<LeadRow> = {},
): LeadRow {
  const lead = getLead(leadId);
  if (!lead) throw new Error(`lead ${leadId} not found`);
  const from = lead.status as LeadState;
  if (from !== to && !canTransition(from, to)) {
    throw new Error(`illegal transition ${from} → ${to}`);
  }
  const policy = POLICY[to];
  const updated = updateLead(leadId, {
    ...patch,
    status: to,
    owner_agent: policy.owner === "admin" ? lead.owner_agent : policy.owner,
    next_action: policy.terminal ? null : policy.owes,
    next_action_at: policy.terminal ? null : deadline(policy.slaMinutes),
  });
  addEvent(leadId, actor, `status:${from}→${to}`, reason);
  return updated;
}

/** Called after every customer message: recompute the state from the data. */
export function reconcile(leadId: number, actor = "faizal"): LeadRow {
  const lead = getLead(leadId);
  if (!lead) throw new Error(`lead ${leadId} not found`);
  const state = lead.status as LeadState;
  if (POLICY[state].terminal) return lead;

  const { score } = completeness(lead);
  if (score !== lead.completeness) updateLead(leadId, { completeness: score });
  const fresh = getLead(leadId)!;
  const gate = canSchedule(fresh);

  // Capture always moves a lead forward; nothing here sends it backwards.
  if (state === "new" || state === "needs_info" || state === "callback_due") {
    return transition(leadId, "qualifying", actor, "customer replied with details");
  }
  if (state === "qualifying" && gate.ok) {
    return transition(leadId, "qualified", actor, `completeness ${score}% — all required fields present`);
  }
  if (state === "qualifying" && !gate.ok) {
    updateLead(leadId, {
      next_action: `collect: ${gate.missing.join(", ")}`,
      next_action_at: deadline(POLICY.qualifying.slaMinutes),
    });
  }
  return getLead(leadId)!;
}

/** Operations Coordinator: propose a slot, then wait for admin approval. */
export function proposeAndQueueApproval(leadId: number): LeadRow {
  const lead = getLead(leadId);
  if (!lead) throw new Error(`lead ${leadId} not found`);
  const gate = canSchedule(lead);
  if (!gate.ok) throw new Error(`cannot schedule, missing: ${gate.missing.join(", ")}`);

  const zone = zoneForArea(lead.area);
  const { slot_date, slot_window } = proposeSlot(zone, lead.preferred_date ?? undefined);
  createSchedule({
    lead_id: leadId,
    slot_date,
    slot_window,
    zone,
    proposed_by: "vishnu",
    notes: `requested: ${lead.preferred_date ?? "none"}; zone: ${zone}`,
  });
  addMessage(
    leadId,
    "agent",
    `Proposed pickup for ${slot_date} (${slot_window}) in zone ${zone}. Waiting for admin approval before confirming.`,
    "vishnu",
  );
  return transition(leadId, "schedule_proposed", "vishnu", `slot ${slot_date} ${slot_window}`);
}

export function approveSchedule(scheduleId: number, approver = "admin"): void {
  setScheduleStatus(scheduleId, "approved", approver);
  const row = listSchedules().find((schedule) => schedule.id === scheduleId);
  if (!row) return;
  transition(row.lead_id, "approved", approver, `schedule ${scheduleId} approved`);
  addMessage(row.lead_id, "agent", `Approved: pickup on ${row.slot_date}, ${row.slot_window}. Confirming with you now.`, "sneha");
}

export function rejectSchedule(scheduleId: number, approver = "admin", reason = "slot rejected"): void {
  setScheduleStatus(scheduleId, "rejected", approver);
  const row = listSchedules().find((schedule) => schedule.id === scheduleId);
  if (!row) return;
  transition(row.lead_id, "qualified", approver, reason);
  addEvent(row.lead_id, approver, "schedule_rejected", reason);
}

export function markCollected(leadId: number): void {
  const schedule = listSchedules().find((row) => row.lead_id === leadId && row.status === "approved");
  if (schedule) setScheduleStatus(schedule.id, "collected", "sneha");
  transition(leadId, "collected", "sneha", "items collected");
  const lead = getLead(leadId)!;
  addMessage(
    leadId,
    "agent",
    lead.data_bearing
      ? "Collected. Data-bearing devices go for destruction first; the record follows within the day."
      : "Collected. Items are on the recycling route; the disposal record follows within the day.",
    "nandana",
  );
}

export function requestReschedule(leadId: number, note: string): void {
  transition(leadId, "reschedule_requested", "rohit", note);
  addMessage(leadId, "agent", `No problem — I've asked operations for a new slot. ${note}`.trim(), "rohit");
}

export function scheduleCallback(leadId: number, hoursFromNow: number, reason: string): void {
  const due = new Date(Date.now() + hoursFromNow * 3_600_000).toISOString().slice(0, 19).replace("T", " ");
  createCallback(leadId, due, reason);
  transition(leadId, "callback_due", "disha", reason);
}

/* ------------------------------------------------------------------ sweep -- */

export interface SweepResult {
  ranAt: string;
  examined: number;
  actions: { leadRef: string; action: string; detail: string }[];
}

/**
 * Enforces the SLAs. Idempotent: an action only fires while next_action_at is in
 * the past, and every action rewrites next_action_at, so running it twice in a
 * minute cannot double-nudge a customer.
 */
export function sweep(): SweepResult {
  const overdue = overdueLeads();
  const actions: SweepResult["actions"] = [];

  for (const lead of overdue) {
    const state = lead.status as LeadState;
    const policy = POLICY[state];
    if (!policy.overdue || policy.overdue === "none") continue;

    if (policy.overdue === "nudge") {
      // Two nudges, then a human. Without the cap this is an infinite loop that
      // messages the customer forever and never reaches an admin.
      if ((lead.nudge_count ?? 0) >= 2) {
        transition(lead.id, "escalated", "sarath", `no reply after ${lead.nudge_count} nudges in ${state}`);
        addEvent(lead.id, "sarath", "escalated_after_nudges", `state ${state}, owner ${policy.owner}`);
        actions.push({ leadRef: lead.ref, action: "escalate", detail: `state ${state} after nudges` });
        continue;
      }
      addMessage(lead.id, "agent", nudgeText(lead), "rohit");
      updateLead(lead.id, {
        nudge_count: (lead.nudge_count ?? 0) + 1,
        next_action: `nudge ${(lead.nudge_count ?? 0) + 1} sent; next check in ${policy.slaMinutes ?? 60} minutes`,
        next_action_at: deadline(policy.slaMinutes ?? 60),
      });
      addEvent(lead.id, "rohit", "sla_nudge", `state ${state} overdue (nudge ${(lead.nudge_count ?? 0) + 1})`);
      actions.push({ leadRef: lead.ref, action: "nudge", detail: `state ${state}` });
      continue;
    }

    if (policy.overdue === "callback") {
      createCallback(lead.id, deadline(120)!, `SLA: ${state} not advanced`);
      transition(lead.id, "callback_due", "disha", `no movement in ${state}`);
      actions.push({ leadRef: lead.ref, action: "callback", detail: `state ${state}` });
      continue;
    }

    if (policy.overdue === "reject") {
      transition(lead.id, "rejected", "aditya", "auto-rejected after SLA");
      actions.push({ leadRef: lead.ref, action: "reject", detail: `state ${state}` });
      continue;
    }

    if (policy.overdue === "escalate") {
      transition(lead.id, "escalated", "sarath", `SLA breach in ${state} (owner ${policy.owner})`);
      addEvent(lead.id, "sarath", "escalated_to_admin", `owner ${policy.owner} missed ${policy.slaMinutes}m SLA`);
      actions.push({ leadRef: lead.ref, action: "escalate", detail: `state ${state}` });
    }
  }

  return { ranAt: new Date().toISOString(), examined: overdue.length, actions };
}

function nudgeText(lead: LeadRow): string {
  const { missing } = completeness(lead);
  if (missing.length) {
    return `Just checking in — to book the pickup I still need: ${missing.join(", ")}. Reply here and I'll finish it off.`;
  }
  return "Just checking in on your e-waste pickup. Reply here and I'll pick it straight back up, or say the word and I'll call you instead.";
}
