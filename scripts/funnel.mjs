// End-to-end test of the AI-ops funnel: chat interview → lead → photo →
// proposal → admin approval → WhatsApp ingest → SLA sweep.
// Run after `npm run build`:  node scripts/funnel.mjs
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";

const PORT = Number(process.env.FUNNEL_PORT ?? 4402);
const BASE = `http://127.0.0.1:${PORT}`;
const results = [];
let adminCookie = "";
let chatCookie = "";
let leadRef = "";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

function record(name, ok, detail = "") {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const server = spawn(process.execPath, ["dist/server/entry.mjs"], {
  env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", ADMIN_PASSWORD: "funnel-pass", DATABASE_PATH: "./data/funnel-test.db" },
  stdio: ["ignore", "pipe", "pipe"],
});
let log = "";
server.stdout.on("data", (c) => (log += c));
server.stderr.on("data", (c) => (log += c));

async function ready() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const r = await fetch(`${BASE}/api/health/`);
      if (r.ok) return true;
    } catch {}
    await wait(500);
  }
  return false;
}

async function chat(text) {
  const r = await fetch(`${BASE}/api/chat/`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(chatCookie ? { cookie: chatCookie } : {}) },
    body: JSON.stringify({ text, source_path: "/home-e-waste-pickup/" }),
  });
  const setCookie = r.headers.get("set-cookie");
  if (setCookie) chatCookie = setCookie.split(";")[0];
  return { status: r.status, data: await r.json() };
}

try {
  if (!(await ready())) throw new Error(`server did not start\n${log}`);

  // --- interview -------------------------------------------------------------
  const opened = await chat("");
  leadRef = opened.data.ref;
  record("chat opens a lead", opened.status === 200 && Boolean(leadRef), leadRef);
  record("first question asks for name", opened.data.replies?.[0]?.expects === "name");
  record("quick replies offered", Array.isArray(opened.data.quickReplies) && opened.data.quickReplies.length >= 3, JSON.stringify(opened.data.quickReplies));

  const answers = [
    ["Arun Kumar", "name"],
    ["+919000000123", "phone"],
    ["Kakkanad, Kochi", "area"],
    ["3 laptops, 1 printer, 2 UPS batteries", "items"],
    ["yes", "data_bearing"],
    ["2026-12-18", "preferred_date"],
    ["yes", "consent"],
  ];

  let last;
  for (const [answer] of answers) {
    last = await chat(answer);
    if (last.status !== 200) break;
  }
  record("interview completes", last?.status === 200, JSON.stringify(last?.data?.status ?? ""));
  record("quick replies clear once complete", Array.isArray(last?.data?.quickReplies) && last.data.quickReplies.length === 0, JSON.stringify(last?.data?.quickReplies));
  record("lead queued for approval", last?.data?.status === "schedule_proposed", String(last?.data?.status));
  record("whatsapp handoff offered", String(last?.data?.whatsapp ?? "").startsWith("https://wa.me/"));

  // --- photo -----------------------------------------------------------------
  const form = new FormData();
  form.append("file", new Blob([PNG], { type: "image/png" }), "items.png");
  const upload = await fetch(`${BASE}/api/uploads/`, { method: "POST", headers: { cookie: chatCookie }, body: form });
  const uploadData = await upload.json().catch(() => ({}));
  record("photo upload accepted", upload.status === 201 && uploadData.count === 1, JSON.stringify(uploadData));

  const photoName = uploadData.filename;
  const noAuthPhoto = await fetch(`${BASE}/api/uploads/view/?f=${photoName}`, { redirect: "manual" });
  record("photo is not public", noAuthPhoto.status === 401, `status ${noAuthPhoto.status}`);

  // --- admin -----------------------------------------------------------------
  const login = await fetch(`${BASE}/api/admin/login/`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ password: "funnel-pass" }),
  });
  adminCookie = (login.headers.get("set-cookie") ?? "").split(";")[0];
  record("admin signs in", login.status === 303 && adminCookie.startsWith("ew_admin="));

  const photoAuthed = await fetch(`${BASE}/api/uploads/view/?f=${photoName}`, { headers: { cookie: adminCookie } });
  record("admin can view photo", photoAuthed.status === 200, `status ${photoAuthed.status}`);

  const board = await fetch(`${BASE}/admin/leads/`, { headers: { cookie: adminCookie } });
  const boardHtml = await board.text();
  record("lead board lists the lead", board.status === 200 && boardHtml.includes(leadRef));

  const leadId = boardHtml.match(new RegExp(`/admin/leads/(\\d+)/[^"]*"[^>]*>${leadRef}`))?.[1] ?? boardHtml.match(/\/admin\/leads\/(\d+)\//)?.[1];
  record("lead detail id resolved", Boolean(leadId), String(leadId));

  const detail = await fetch(`${BASE}/admin/leads/${leadId}/`, { headers: { cookie: adminCookie } });
  const detailHtml = await detail.text();
  record("detail shows item list", detail.status === 200 && detailHtml.includes("3 laptops"));
  record("detail shows transcript", detailHtml.includes("Arun Kumar"));
  record("detail shows audit trail", detailHtml.includes("status:"));

  const approvals = await fetch(`${BASE}/admin/approvals/`, { headers: { cookie: adminCookie } });
  const approvalsHtml = await approvals.text();
  record("approval queue holds the proposal", approvals.status === 200 && approvalsHtml.includes(leadRef));

  const approve = await fetch(`${BASE}/api/admin/leads/`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: adminCookie },
    body: new URLSearchParams({ lead_id: String(leadId), action: "approve", back: "/admin/approvals/" }),
  });
  record("admin approves schedule", approve.status === 303);

  const afterApproval = await (await fetch(`${BASE}/admin/leads/${leadId}/`, { headers: { cookie: adminCookie } })).text();
  record("lead moved to approved", afterApproval.includes("approved"));
  record("approval recorded", afterApproval.includes("approved by admin"));

  // --- whatsapp ingest -------------------------------------------------------
  const wa = await fetch(`${BASE}/api/whatsapp/webhook/`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ from: "+919000000999", text: "Hi, I have 2 old laptops to dispose of" }),
  });
  const waData = await wa.json().catch(() => ({}));
  record("whatsapp inbound opens a lead", wa.status === 200 && Boolean(waData.ref), JSON.stringify(waData).slice(0, 120));

  const waAgain = await fetch(`${BASE}/api/whatsapp/webhook/`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ entry: [{ changes: [{ value: { messages: [{ from: "919000000999", text: { body: "Vyttila, Kochi" } }] } }] }] }),
  });
  const waAgainData = await waAgain.json().catch(() => ({}));
  record("cloud-api shape parses", waAgain.status === 200 && waAgainData.ref === waData.ref, String(waAgainData.ref));

  // --- sweep -----------------------------------------------------------------
  const sweepUnauth = await fetch(`${BASE}/api/ops/sweep/`, { method: "POST", redirect: "manual" });
  record("sweep needs auth", sweepUnauth.status === 401, `status ${sweepUnauth.status}`);

  const sweep = await fetch(`${BASE}/api/ops/sweep/`, { method: "POST", headers: { cookie: adminCookie } });
  const sweepData = await sweep.json().catch(() => ({}));
  record("sweep runs", sweep.status === 200 && Boolean(sweepData.ranAt), `${sweepData.examined ?? 0} examined`);

  // A lead left past its deadline must escalate, and the sweep must be idempotent.
  // A fresh conversation where the customer refuses consent must close cleanly.
  chatCookie = "";
  await chat("");
  for (const answer of ["Vinod", "+919000000555", "Aluva", "1 desktop", "no", "any day"]) await chat(answer);
  const declined = await chat("no");
  record("declined consent closes the lead", declined.data?.status === "rejected", String(declined.data?.status));

  // A message after closure must reach a human, not sit unread.
  const afterClose = await chat("actually can you still take it?");
  record("post-closure message is routed to a callback", afterClose.status === 200 && (afterClose.data.replies?.[0]?.agent === "aditya" || afterClose.data.replies?.[0]?.agent === "disha"), String(afterClose.data.replies?.[0]?.agent));

  // --- SLA enforcement -------------------------------------------------------
  // Backdate a live lead's deadline, then prove the sweep escalates it and is
  // idempotent (a second run does not escalate twice).
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync("./data/funnel-test.db");
  const victim = db.prepare("SELECT id, ref, status FROM leads WHERE status IN ('qualifying','new') ORDER BY id DESC LIMIT 1").get();
  db.prepare("UPDATE leads SET next_action_at = datetime('now','-2 hours') WHERE id = ?").run(victim.id);

  const runSweep = async () => (await (await fetch(`${BASE}/api/ops/sweep/`, { method: "POST", headers: { cookie: adminCookie } })).json()).actions ?? [];
  const backdate = () => db.prepare("UPDATE leads SET next_action_at = datetime('now','-2 hours') WHERE id = ?").run(victim.id);

  const first = await runSweep();
  record("sweep nudges first", first.some((a) => a.action === "nudge"), JSON.stringify(first));
  backdate();
  const second2 = await runSweep();
  record("sweep nudges a second time", second2.some((a) => a.action === "nudge"), JSON.stringify(second2));
  backdate();
  const third = await runSweep();
  const afterEscalate = db.prepare("SELECT status, nudge_count FROM leads WHERE id = ?").get(victim.id);
  record("sweep escalates after two nudges", afterEscalate.status === "escalated", `${victim.ref}: ${afterEscalate.status}, nudges ${afterEscalate.nudge_count}`);
  record("sweep reports the escalation", third.some((a) => a.action === "escalate"), JSON.stringify(third));

  const second = await fetch(`${BASE}/api/ops/sweep/`, { method: "POST", headers: { cookie: adminCookie } });
  const secondData = await second.json().catch(() => ({}));
  record("sweep is idempotent", (secondData.actions ?? []).length === 0, `${(secondData.actions ?? []).length} repeat actions`);

  const trail = db.prepare("SELECT COUNT(*) AS c FROM events WHERE lead_id = ? AND action LIKE 'status:%escalated'").get(victim.id);
  record("escalation is logged once", trail.c === 1, `${trail.c} escalation events`);
  db.close();

  const ops = await fetch(`${BASE}/admin/ops/`, { headers: { cookie: adminCookie } });
  record("ops dashboard renders", ops.status === 200);

  const crew = await fetch(`${BASE}/admin/agents/`, { headers: { cookie: adminCookie } });
  const crewHtml = await crew.text();
  record("crew roster renders", crew.status === 200 && crewHtml.includes("Ananya Nair"));
  record("crew shows pipeline ownership", crewHtml.includes("Vishnu Prakash"));

  // --- UGC: public question submission → admin moderation → published ---
  const qPost = await fetch(`${BASE}/api/questions/`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Test", area: "Kakkanad", item: "Laptop", body: "Can you collect two old laptops and a printer this week?", consent: true, sourcePath: "/home-e-waste-pickup/" }),
  });
  const qJson = await qPost.json().catch(() => ({}));
  record("question submitted", qPost.status === 201 && qJson.ok === true, `status ${qPost.status}`);

  const qShort = await fetch(`${BASE}/api/questions/`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ area: "Kochi", body: "hi" }),
  });
  record("short question rejected", qShort.status === 422, `status ${qShort.status}`);

  const qListBefore = await (await fetch(`${BASE}/api/questions/?path=/home-e-waste-pickup/`)).json();
  record("pending questions are not published", Array.isArray(qListBefore.questions) && qListBefore.questions.length === 0);

  const qAdmin = await fetch(`${BASE}/admin/questions/`, { headers: { cookie: adminCookie } });
  record("admin questions page loads", qAdmin.status === 200, `status ${qAdmin.status}`);

  const health = await (await fetch(`${BASE}/api/health/`)).json();
  record("health reports the funnel", health.ok && health.leads >= 2, JSON.stringify(health));
} catch (error) {
  record("funnel run completed", false, error.message);
} finally {
  server.kill("SIGTERM");
  await wait(300);

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} funnel checks passed`);
  if (failed.length) process.exitCode = 1;
}
