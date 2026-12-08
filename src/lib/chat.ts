// The conversation engine.
//
// Deterministic on purpose: a scripted interview with intent detection, not a
// language model. That means it cannot hallucinate a price, forget a field or
// invent a policy — and every answer it gives is one somebody signed off on.
// src/lib/ai.ts is the seam for adding a model later.
//
// State lives in the database, not in memory, so a dropped connection, a WhatsApp
// reply or a browser refresh resumes at exactly the same question.
import {
  addEvent,
  addMessage,
  getLead,
  listImages,
  updateLead,
  type LeadRow,
} from "./db";
import { reconcile, proposeAndQueueApproval, canSchedule, valueBand, zoneForArea, scheduleCallback } from "./ops";
import { BUSINESS, whatsappLink } from "../data/site";

export interface ChatReply {
  agent: string;
  body: string;
  /** Question the customer is being asked, for the UI placeholder. */
  expects?: Field;
}

export type Field = "name" | "phone" | "area" | "items" | "data_bearing" | "photos" | "preferred_date" | "consent";

const SERVICE_MENU: Record<string, string> = {
  "Book a pickup": "Eligible household pickup is free in Kochi and Ernakulam. The team confirms availability before booking.",
  "Check scrap price": "Quotes depend on material, weight and condition. No price is guaranteed before inspection.",
  "Marketplace price match": "Share the competing offer with our team for review; a match is not guaranteed.",
  "Sell old electronics": "Working devices may qualify for buyback after inspection.",
  "Data destruction": "Wiping, degaussing or shredding is agreed before collection.",
  "Battery recycling": "Flag swollen or leaking batteries before arranging collection.",
  "Business / ITAD": "Businesses can request inventory and destruction documentation.",
  "Check service area": "Kochi and Ernakulam are standard coverage; other districts require feasibility review.",
  "മലയാളം": "ഇ-മാലിന്യ ശേഖരണത്തിന് സഹായം ലഭിക്കാൻ വാട്സ്ആപ്പിൽ ബന്ധപ്പെടാം.",
};

const FIELD_ORDER: Field[] = ["name", "phone", "area", "items", "data_bearing", "photos", "preferred_date", "consent"];

const PROMPTS: Record<Field, string> = {
  name: "Hi, I'm Ewaste Kochi's automated assistant. Choose a service below, or enter your name to request a pickup.",
  phone: "Thanks. What's the best WhatsApp number to confirm the slot on?",
  area: "Which area is the pickup in? A locality plus city is enough — for example Kakkanad, Kochi.",
  items: "What needs to go? List the items with rough counts, for example: 3 laptops, 1 printer, 2 UPS batteries.",
  data_bearing: "Do any of those devices hold data you need destroyed — laptops, phones, hard drives, servers?",
  photos: "If you can, attach a photo or two of the items — it speeds up the quote. Send them with the attach button, or tap Skip.",
  preferred_date: "What day suits you? Give a date (YYYY-MM-DD) or say 'any day' and I'll propose the earliest slot.",
  consent: "Last step: may I store these details and contact you on WhatsApp about this pickup? Reply yes to confirm.",
};

const FIELD_LABEL: Record<Field, string> = {
  name: "name",
  phone: "phone number",
  area: "area",
  items: "item list",
  data_bearing: "data question",
  photos: "photos (optional)",
  preferred_date: "preferred date",
  consent: "consent",
};

export function missingField(lead: LeadRow): Field | null {
  if (!lead.name) return "name";
  if (!lead.phone) return "phone";
  if (!lead.area) return "area";
  if (!lead.items_summary) return "items";
  if (lead.data_bearing === null || lead.data_bearing === undefined) return "data_bearing";
  if (!lead.preferred_date) return "preferred_date";
  if (!lead.consent) return "consent";
  return null;
}

export function nextPrompt(lead: LeadRow): ChatReply | null {
  const field = missingField(lead);
  if (!field) return null;
  return { agent: field === "phone" || field === "area" || field === "items" ? "megha" : "ananya", body: PROMPTS[field], expects: field };
}

/* --------------------------------------------------------------- intents -- */

type Intent = "greeting" | "price" | "human" | "reschedule" | "cancel" | "thanks" | "faq" | "none";

const FAQS: { test: RegExp; answer: string }[] = [
  {
    test: /\b(battery|batteries|ups|inverter)\b/i,
    answer:
      "Batteries are collected separately from general e-waste. UPS and inverter batteries are fine; if a battery is swollen or leaking, tell me before pickup so it's handled safely.",
  },
  {
    test: /\b(tv|television|crt|fridge|refrigerator|washing machine|ac\b|air conditioner)\b/i,
    answer:
      "Yes — TVs and large appliances are collected, but they need transport planning. Give me the item and size and I'll flag it for the route.",
  },
  {
    test: /\b(data|wipe|erase|shred|destroy|privacy|dpdp)\b/i,
    answer:
      "Anything with storage is treated as a data problem first. The method — wiping, degaussing or physical shredding — is agreed before the item leaves your hands, and businesses get a record per device.",
  },
  {
    test: /\b(area|location|cover|outside|district|wayanad|kollam|thrissur|kozhikode)\b/i,
    answer:
      "Kochi and Ernakulam district are standard coverage. Outside the district it's a feasibility check — I'll take the details and operations confirms whether a trip can be planned.",
  },
  {
    test: /\b(free|cost|charge|price|rate|how much)\b/i,
    answer:
      "Doorstep pickup is free for eligible household collections in Kochi and Ernakulam. Out-of-district collection may carry a charge depending on distance and volume, and any buyback figure is confirmed after inspection — I won't quote a number I can't stand behind.",
  },
  {
    test: /\b(certificate|record|form|compliance|epr)\b/i,
    answer:
      "For business collections you get an inventory and a destruction record referencing the same serials. For households, a record can be issued on request for anything destroyed.",
  },
];

export function detectIntent(text: string): { intent: Intent; reply?: string } {
  const value = text.trim();
  if (!value) return { intent: "none" };
  if (/\b(human|agent|person|call me|phone me|talk to someone)\b/i.test(value)) return { intent: "human" };
  if (/\b(reschedul|another day|different day|postpone|change.*(date|slot))\b/i.test(value)) return { intent: "reschedule" };
  if (/\b(cancel|not interested|stop)\b/i.test(value)) return { intent: "cancel" };
  if (/\b(thanks|thank you|ok thanks|great|perfect)\b/i.test(value)) return { intent: "thanks" };
  if (/\b(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(value) && value.split(/\s+/).length <= 4) {
    return { intent: "greeting" };
  }
  for (const faq of FAQS) {
    if (faq.test.test(value)) return { intent: "faq", reply: faq.answer };
  }
  if (/\b(price|cost|rate|how much|quote)\b/i.test(value)) return { intent: "price" };
  return { intent: "none" };
}

/* ------------------------------------------------------------- answering -- */

function parseDate(text: string): string | null {
  const value = text.trim().toLowerCase();
  if (/\b(any|anyday|any day|asap|earliest|whenever)\b/.test(value)) {
    const date = new Date();
    date.setDate(date.getDate() + 2);
    return date.toISOString().slice(0, 10);
  }
  const iso = value.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = value.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() > 2000) return parsed.toISOString().slice(0, 10);
  return null;
}

function yesNo(text: string): boolean | null {
  if (/\b(yes|yeah|yep|sure|ok|okay|correct|right|confirm)\b/i.test(text)) return true;
  if (/\b(no|nope|none|not|nah)\b/i.test(text)) return false;
  return null;
}

function summariseItems(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, 400);
}

export interface ChatTurn {
  lead: LeadRow;
  replies: ChatReply[];
  done: boolean;
  whatsapp: string;
}

/** Handles one inbound customer message and returns the agent replies. */
export function handleMessage(leadId: number, text: string): ChatTurn {
  const lead = getLead(leadId)!;
  const replies: ChatReply[] = [];
  const intent = detectIntent(text);
  const field = missingField(lead);

  // A message on a closed lead is still a customer waiting. Route it to a human
  // rather than letting it sit in the transcript unread.
  if (lead.status === "rejected") {
    const reply: ChatReply = {
      agent: "aditya",
      body: "This request was closed, so I won't reopen it automatically. If you'd like to start again, message the team on WhatsApp and they'll pick it up from there.",
    };
    addMessage(leadId, "agent", reply.body, "aditya");
    addEvent(leadId, "aditya", "message_on_closed_lead", text.slice(0, 200));
    return { lead, replies: [reply], done: true, whatsapp: handoffUrl(lead) };
  }

  if (lead.status === "closed_won" || lead.status === "collected") {
    scheduleCallback(leadId, 2, "customer wrote after the job was closed");
    const reply: ChatReply = {
      agent: "disha",
      body: "Thanks for getting back in touch — I've flagged this for the team and someone will call you within a couple of hours.",
    };
    addMessage(leadId, "agent", reply.body, "disha");
    return { lead: getLead(leadId)!, replies: [reply], done: false, whatsapp: handoffUrl(lead) };
  }

  const serviceAnswer = SERVICE_MENU[text.trim()];
  if (Object.hasOwn(SERVICE_MENU, text.trim()) && serviceAnswer) {
    const reply: ChatReply = { agent: "megha", body: serviceAnswer };
    addMessage(leadId, "agent", reply.body, reply.agent);
    const prompt = nextPrompt(lead);
    return { lead, replies: prompt ? [reply, prompt] : [reply], done: false, whatsapp: handoffUrl(lead) };
  }

  // Interrupts are answered first, then the interview resumes where it was.
  if (intent.intent === "human") {
    addMessage(leadId, "system", "customer asked for a human", "disha");
    replies.push({
      agent: "disha",
      body: "Of course — I've put you through to the team. Someone will call you on this number shortly. If you'd rather not wait, tap the WhatsApp button and you'll reach us directly.",
    });
    addMessage(leadId, "agent", replies[0].body, "disha");
    const prompt = nextPrompt(getLead(leadId)!);
    if (prompt) {
      replies.push(prompt);
      addMessage(leadId, "agent", prompt.body, prompt.agent);
    }
    return { lead: getLead(leadId)!, replies, done: false, whatsapp: handoffUrl(getLead(leadId)!) };
  }

  if (intent.intent === "reschedule" && lead.status !== "new" && lead.status !== "qualifying") {
    replies.push({
      agent: "rohit",
      body: "No problem, I'll get operations to offer a new slot. If you have a date in mind, send it now and I'll pass it on.",
    });
    addMessage(leadId, "agent", replies[0].body, "rohit");
    updateLead(leadId, { status: "reschedule_requested", next_action: "operations to re-propose a slot" });
    addMessage(leadId, "system", "reschedule requested in chat", "rohit");
    return { lead: getLead(leadId)!, replies, done: false, whatsapp: handoffUrl(getLead(leadId)!) };
  }

  if (intent.intent === "cancel") {
    replies.push({
      agent: "rohit",
      body: "Understood — I've stopped the booking. If it's just the timing, say the word and I'll hold the request instead of closing it.",
    });
    addMessage(leadId, "agent", replies[0].body, "rohit");
    updateLead(leadId, { status: "rejected", next_action: null, next_action_at: null, notes: "customer cancelled in chat" });
    return { lead: getLead(leadId)!, replies, done: true, whatsapp: handoffUrl(getLead(leadId)!) };
  }

  if (intent.reply) {
    replies.push({ agent: "megha", body: intent.reply });
    addMessage(leadId, "agent", intent.reply, "megha");
  }

  // Store the answer against whichever field is currently being asked.
  if (field) {
    const updated = applyAnswer(lead, field, text);
    if (updated.error) {
      const retry: ChatReply = { agent: "megha", body: updated.error, expects: field };
      replies.push(retry);
      addMessage(leadId, "agent", retry.body, "megha");
      return { lead: getLead(leadId)!, replies, done: false, whatsapp: handoffUrl(getLead(leadId)!) };
    }
    if (updated.ack) {
      replies.push({ agent: updated.agent ?? "megha", body: updated.ack });
      addMessage(leadId, "agent", updated.ack, updated.agent ?? "megha");
    }
  }

  // Photos are uploaded out of band; acknowledge once at least one exists.
  const images = listImages(leadId);
  if (images.length > 0 && !lead.preferred_date) {
    updateLead(leadId, { next_action: "photos received; awaiting preferred date" });
  }

  let current = reconcile(leadId);
  const prompt = nextPrompt(current);

  if (prompt) {
    replies.push(prompt);
    addMessage(leadId, "agent", prompt.body, prompt.agent);
    return { lead: current, replies, done: false, whatsapp: handoffUrl(current) };
  }

  // Everything captured: Quality Controller gate, then Ops Coordinator proposes a slot.
  const gate = canSchedule(current);
  if (!gate.ok) {
    const reply: ChatReply = {
      agent: "faizal",
      body: `I still need: ${gate.missing.join(", ")}. Send it here and I'll finish the booking.`,
    };
    replies.push(reply);
    addMessage(leadId, "agent", reply.body, "faizal");
    return { lead: current, replies, done: false, whatsapp: handoffUrl(current) };
  }

  if (current.status === "qualifying" || current.status === "new") {
    current = reconcile(leadId);
  }

  let queued = false;
  if (current.status === "qualified") {
    try {
      updateLead(leadId, { value_band: valueBand(current.items_summary) });
      current = proposeAndQueueApproval(leadId);
      queued = true;
    } catch {
      queued = false;
    }
  }

  const zone = zoneForArea(current.area);
  const summary: ChatReply = {
    agent: "vishnu",
    body: queued
      ? `That's everything I need. I've put a pickup request in for ${current.area} (${zone}) and sent it to the team for approval — you'll get the confirmed date on WhatsApp. Reference ${current.ref}.`
      : `That's everything I need. Reference ${current.ref} — the team will confirm the slot on WhatsApp.`,
  };
  replies.push(summary);
  addMessage(leadId, "agent", summary.body, "vishnu");

  return { lead: getLead(leadId)!, replies, done: true, whatsapp: handoffUrl(getLead(leadId)!) };
}

function applyAnswer(
  lead: LeadRow,
  field: Field,
  text: string,
): { ack?: string; error?: string; agent?: string } {
  const value = text.trim();

  switch (field) {
    case "name": {
      // A first WhatsApp message is often the whole request ("hi, 2 laptops to
      // dispose"). Treating that as a name produces "Nice to meet you, Hi," —
      // so anything long, or naming items, is stored as the item list instead.
      const looksLikeRequest =
        value.length > 40 ||
        /\b(laptop|computer|desktop|phone|printer|server|battery|ups|monitor|tv|dispose|recycle|pickup|scrap)\b/i.test(value);
      if (looksLikeRequest) {
        if (!lead.items_summary) updateLead(lead.id, { items_summary: summariseItems(value) });
        return { error: "Thanks — I've noted that. What's your name?", agent: "ananya" };
      }
      if (value.length < 2) return { error: "I didn't catch a name there — what should I call you?" };
      updateLead(lead.id, { name: value.slice(0, 80) });
      return { ack: `Nice to meet you, ${value.split(/\s+/)[0]}.`, agent: "ananya" };
    }
    case "phone": {
      const digits = value.replace(/\D/g, "");
      if (digits.length < 8) return { error: "That doesn't look like a complete number. Send it with the country code, e.g. +91 90000 00000." };
      updateLead(lead.id, { phone: value.slice(0, 20) });
      return { ack: "Got it — I'll use that for the confirmation.", agent: "megha" };
    }
    case "area": {
      if (value.length < 3) return { error: "Which locality is that? Even a landmark helps — e.g. Vyttila, Kochi." };
      const zone = zoneForArea(value);
      updateLead(lead.id, { area: value.slice(0, 120) });
      const note =
        zone === "out-of-district"
          ? "That's outside our standard area, so I'll flag it as a feasibility check — it may still be possible for a batch."
          : zone === "unknown"
            ? "I've noted that — operations will confirm the route."
            : "That's inside our standard coverage.";
      return { ack: note, agent: "sneha" };
    }
    case "items": {
      if (value.length < 3) return { error: "List what needs to go, with rough counts if you can." };
      updateLead(lead.id, { items_summary: summariseItems(value) });
      return { ack: "Noted. That helps with the quote and the vehicle.", agent: "megha" };
    }
    case "data_bearing": {
      const answer = yesNo(value);
      if (answer === null) return { error: "A quick yes or no works: do any of the devices hold data?" };
      updateLead(lead.id, { data_bearing: answer ? 1 : 0 });
      return {
        ack: answer
          ? "Understood — those get separated and destroyed before anything is resold or recycled."
          : "Good, so it's recycling only. If that changes, tell me before pickup.",
        agent: "nandana",
      };
    }
    case "preferred_date": {
      const date = parseDate(value);
      if (!date) return { error: "Give me a date like 2026-12-15, or say 'any day' and I'll propose the earliest slot." };
      updateLead(lead.id, { preferred_date: date });
      return { ack: `Noted for ${date} — operations will confirm the actual window.`, agent: "vishnu" };
    }
    case "consent": {
      const answer = yesNo(value);
      if (answer === null) return { error: "Just reply yes to confirm I can store these details and contact you." };
      if (!answer) {
        updateLead(lead.id, { status: "rejected", next_action: null, next_action_at: null, notes: "consent declined" });
        return { ack: "Understood — I won't store anything further. You can still reach the team directly on WhatsApp.", agent: "aditya" };
      }
      updateLead(lead.id, { consent: 1 });
      return { ack: "Thank you — that's everything.", agent: "faizal" };
    }
    default:
      return {};
  }
}

export function handoffUrl(lead: LeadRow): string {
  const lines = [
    `E-waste pickup request ${lead.ref}`,
    lead.name ? `Name: ${lead.name}` : null,
    lead.phone ? `Phone: ${lead.phone}` : null,
    lead.area ? `Area: ${lead.area}` : null,
    lead.items_summary ? `Items: ${lead.items_summary}` : null,
    lead.data_bearing ? "Data destruction needed: yes" : null,
    lead.preferred_date ? `Preferred: ${lead.preferred_date}` : null,
  ].filter(Boolean);
  return whatsappLink(lines.join("\n"));
}

/** Short, tappable options so the customer never faces a blank box. */
export function quickRepliesFor(lead: LeadRow): string[] {
  if (lead.status === "rejected" || lead.status === "closed_won") return ["Start a new request", "Talk to a human"];
  const field = missingField(lead);
  if (!field) return [];
  if (field === "name") return [...Object.keys(SERVICE_MENU), "Talk to a human"];
  if (field === "data_bearing") return ["Yes, data destruction needed", "No, recycling only", "Not sure"];
  if (field === "consent") return ["Yes", "No"];
  if (field === "preferred_date") return ["Any day", "This week", "Next week"];
  if (field === "area") return ["Kakkanad, Kochi", "Edappally, Kochi", "Kalamassery", "Outside Kochi"];
  return [];
}

export function openingMessages(lead: LeadRow): ChatReply[] {
  const prompt = nextPrompt(lead);
  return prompt ? [prompt] : [];
}

export { BUSINESS };
