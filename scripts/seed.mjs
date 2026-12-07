// Demo data so the admin dashboard is not empty on first run.
// Usage: node scripts/seed.mjs   (writes to $DATABASE_PATH or ./data/app.db)
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const file = resolve(process.env.DATABASE_PATH ?? "./data/app.db");
mkdirSync(dirname(file), { recursive: true });
const db = new DatabaseSync(file);

// Mirror of src/lib/db.ts. If a legacy `leads` table exists (the pre-funnel
// enquiries shape), drop it so the pipeline schema can be created.
const existing = db.prepare("PRAGMA table_info(leads)").all();
if (existing.length && !existing.some((column) => column.name === "ref")) {
  db.exec("DROP TABLE leads");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, reference TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    phone TEXT NOT NULL, city TEXT NOT NULL, items TEXT NOT NULL, address TEXT,
    preferred_date TEXT, notes TEXT, source_path TEXT, status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL UNIQUE, name TEXT, phone TEXT, email TEXT,
    area TEXT, address TEXT, lat REAL, lng REAL, items_summary TEXT,
    data_bearing INTEGER NOT NULL DEFAULT 0, preferred_date TEXT, value_band TEXT,
    channel TEXT NOT NULL DEFAULT 'webchat', source_path TEXT, status TEXT NOT NULL DEFAULT 'new',
    owner_agent TEXT NOT NULL DEFAULT 'ananya', completeness INTEGER NOT NULL DEFAULT 0,
    consent INTEGER NOT NULL DEFAULT 0, notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_activity_at TEXT NOT NULL DEFAULT (datetime('now')),
    next_action TEXT, next_action_at TEXT, nudge_count INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, role TEXT NOT NULL,
    agent TEXT, body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS images (
    id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, filename TEXT NOT NULL,
    mime TEXT NOT NULL, bytes INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, slot_date TEXT NOT NULL,
    slot_window TEXT NOT NULL, zone TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'proposed',
    proposed_by TEXT NOT NULL DEFAULT 'vishnu', approved_by TEXT, approved_at TEXT, notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS callbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, due_at TEXT NOT NULL,
    reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created_by TEXT NOT NULL DEFAULT 'disha',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER, agent TEXT NOT NULL,
    action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS route_overrides (
    path TEXT PRIMARY KEY, indexable INTEGER NOT NULL DEFAULT 1, priority REAL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const bookings = [
  ["SEED-1", "Anitha Menon", "+919000000101", "Kakkanad, Kochi", "2 laptops, 1 printer", "Athulya block, 3rd floor", "new", "/home-e-waste-pickup/"],
  ["SEED-2", "Rahul Nair", "+919000000102", "Edappally, Kochi", "12 desktops, 12 monitors", "Office clearance, gate pass ready", "contacted", "/corporate/"],
  ["SEED-3", "Sneha Pillai", "+919000000103", "Kalamassery", "1 server, 4 HDDs", "Needs destruction record", "scheduled", "/server-data-erasure/"],
];

for (const [reference, name, phone, city, items, notes, status, source] of bookings) {
  db.prepare(
    `INSERT OR IGNORE INTO bookings (reference, name, phone, city, items, notes, status, source_path)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(reference, name, phone, city, items, notes, status, source);
}

// Demo leads spread across the pipeline, each with a transcript and an audit trail.
const leads = [
  {
    ref: "EK-DEMO-1", name: "Anitha Menon", phone: "+919000000101", area: "Kakkanad, Kochi",
    items: "2 laptops, 1 printer", status: "qualifying", owner: "megha", fill: 66, consent: 1,
    next: "collect: preferred date, consent", dataBearing: 1,
    messages: [
      ["agent", "ananya", "Hi, I'm Ananya from Ewaste Kochi. I can book a free pickup for you in a couple of minutes. What's your name?"],
      ["customer", null, "Anitha"],
      ["agent", "megha", "Which area is the pickup in? A locality plus city is enough."],
      ["customer", null, "Kakkanad, Kochi"],
      ["agent", "megha", "What needs to go? List the items with rough counts."],
      ["customer", null, "2 laptops and 1 printer"],
    ],
  },
  {
    ref: "EK-DEMO-2", name: "Rahul Nair", phone: "+919000000102", area: "Edappally, Kochi",
    items: "12 desktops, 12 monitors", status: "schedule_proposed", owner: "vishnu", fill: 100, consent: 1,
    next: "Admin approves or rejects the proposed slot", dataBearing: 1,
    messages: [
      ["agent", "megha", "Noted. That helps with the quote and the vehicle."],
      ["agent", "vishnu", "Proposed pickup in zone kochi-core. Waiting for admin approval before confirming."],
    ],
  },
  {
    ref: "EK-DEMO-3", name: "Sneha Pillai", phone: "+919000000103", area: "Kalamassery",
    items: "1 server, 4 HDDs", status: "approved", owner: "sneha", fill: 100, consent: 1,
    next: "Confirm the slot to the customer on WhatsApp", dataBearing: 1,
    messages: [
      ["agent", "nandana", "Understood — those get separated and destroyed before anything is resold or recycled."],
      ["agent", "sneha", "Approved: pickup is confirmed. See you then."],
    ],
  },
];

for (const lead of leads) {
  const inserted = db
    .prepare(
      `INSERT OR IGNORE INTO leads (ref, name, phone, area, items_summary, data_bearing, channel,
        source_path, status, owner_agent, completeness, consent, next_action, next_action_at)
       VALUES (?, ?, ?, ?, ?, ?, 'webchat', '/home-e-waste-pickup/', ?, ?, ?, ?, ?, datetime('now','+2 hours'))`,
    )
    .run(lead.ref, lead.name, lead.phone, lead.area, lead.items, lead.dataBearing, lead.status, lead.owner, lead.fill, lead.consent, lead.next);

  const row = db.prepare("SELECT id FROM leads WHERE ref = ?").get(lead.ref);
  if (!row || inserted.changes === 0) continue;

  for (const [role, agent, body] of lead.messages) {
    db.prepare("INSERT INTO messages (lead_id, role, agent, body) VALUES (?, ?, ?, ?)").run(row.id, role, agent, body);
  }
  db.prepare("INSERT INTO events (lead_id, agent, action, detail) VALUES (?, 'ananya', 'conversation_opened', 'demo data')").run(row.id);
  db.prepare("INSERT INTO events (lead_id, agent, action, detail) VALUES (?, 'faizal', 'completeness_checked', ?)").run(row.id, `${lead.fill}%`);

  if (lead.status === "schedule_proposed" || lead.status === "approved") {
    db.prepare(
      `INSERT INTO schedules (lead_id, slot_date, slot_window, zone, status, proposed_by, approved_by, approved_at)
       VALUES (?, date('now','+3 days'), '10:00–13:00', 'kochi-core', ?, 'vishnu', ?, ?)`,
    ).run(row.id, lead.status === "approved" ? "approved" : "proposed", lead.status === "approved" ? "admin" : null, lead.status === "approved" ? new Date().toISOString().slice(0, 19).replace("T", " ") : null);
  }
}

console.log(`seeded ${file} — 3 bookings, 3 demo leads, transcripts and schedules`);
