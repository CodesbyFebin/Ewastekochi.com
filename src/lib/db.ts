// SQLite access layer. One connection, created on first use, so the build never
// needs a database but the server always has one.
//
// Pipeline tables (leads, messages, images, schedules, callbacks, events) are the
// AI-ops funnel. `bookings` stays for the simple form on service pages, and every
// booking also opens a lead, so no customer sits in a table nobody watches.
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomBytes } from "node:crypto";

export interface BookingRow {
  id: number;
  reference: string;
  name: string;
  phone: string;
  city: string;
  items: string;
  address: string | null;
  preferred_date: string | null;
  notes: string | null;
  source_path: string | null;
  status: string;
  created_at: string;
}

export interface LeadRow {
  id: number;
  ref: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  area: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  items_summary: string | null;
  data_bearing: number;
  preferred_date: string | null;
  value_band: string | null;
  channel: string;
  source_path: string | null;
  status: string;
  owner_agent: string;
  completeness: number;
  consent: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  last_activity_at: string;
  next_action: string | null;
  next_action_at: string | null;
  nudge_count: number;
}

export interface MessageRow {
  id: number;
  lead_id: number;
  role: "customer" | "agent" | "admin" | "system";
  agent: string | null;
  body: string;
  created_at: string;
}

export interface ImageRow {
  id: number;
  lead_id: number;
  filename: string;
  mime: string;
  bytes: number;
  created_at: string;
}

export interface ScheduleRow {
  id: number;
  lead_id: number;
  slot_date: string;
  slot_window: string;
  zone: string;
  status: "proposed" | "approved" | "rejected" | "collected" | "missed" | "cancelled";
  proposed_by: string;
  approved_by: string | null;
  approved_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface CallbackRow {
  id: number;
  lead_id: number;
  due_at: string;
  reason: string;
  status: "open" | "done" | "missed";
  created_by: string;
  created_at: string;
}

export interface EventRow {
  id: number;
  lead_id: number | null;
  agent: string;
  action: string;
  detail: string;
  created_at: string;
}

let connection: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (connection) return connection;
  const file = resolve(process.env.DATABASE_PATH ?? "./data/app.db");
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL, phone TEXT NOT NULL, city TEXT NOT NULL, items TEXT NOT NULL,
      address TEXT, preferred_date TEXT, notes TEXT, source_path TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref TEXT NOT NULL UNIQUE,
      name TEXT, phone TEXT, email TEXT,
      area TEXT, address TEXT, lat REAL, lng REAL,
      items_summary TEXT,
      data_bearing INTEGER NOT NULL DEFAULT 0,
      preferred_date TEXT,
      value_band TEXT,
      channel TEXT NOT NULL DEFAULT 'webchat',
      source_path TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      owner_agent TEXT NOT NULL DEFAULT 'ananya',
      completeness INTEGER NOT NULL DEFAULT 0,
      consent INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_activity_at TEXT NOT NULL DEFAULT (datetime('now')),
      next_action TEXT,
      next_action_at TEXT,
      nudge_count INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);
    CREATE INDEX IF NOT EXISTS idx_leads_next ON leads(next_action_at);

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      agent TEXT,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_messages_lead ON messages(lead_id);

    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      mime TEXT NOT NULL,
      bytes INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_images_lead ON images(lead_id);

    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      slot_date TEXT NOT NULL,
      slot_window TEXT NOT NULL,
      zone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'proposed',
      proposed_by TEXT NOT NULL DEFAULT 'vishnu',
      approved_by TEXT,
      approved_at TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_schedules_status ON schedules(status);

    CREATE TABLE IF NOT EXISTS callbacks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      due_at TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_by TEXT NOT NULL DEFAULT 'disha',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER,
      agent TEXT NOT NULL,
      action TEXT NOT NULL,
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_events_lead ON events(lead_id);

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      area TEXT,
      item TEXT,
      body TEXT NOT NULL,
      consent INTEGER NOT NULL DEFAULT 0,
      source_path TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      published_at TEXT
    );

    CREATE TABLE IF NOT EXISTS route_overrides (
      path TEXT PRIMARY KEY,
      indexable INTEGER NOT NULL DEFAULT 1,
      priority REAL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Lightweight migration for databases created before nudge tracking existed.
  const columns = db.prepare("PRAGMA table_info(leads)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "nudge_count")) {
    db.exec("ALTER TABLE leads ADD COLUMN nudge_count INTEGER NOT NULL DEFAULT 0");
  }

  connection = db;
  return db;
}

function makeRef(prefix = "EK"): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
}

/* ------------------------------------------------------------------ leads -- */

export function createLead(input: {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  area?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  items_summary?: string | null;
  data_bearing?: boolean;
  preferred_date?: string | null;
  channel?: string;
  source_path?: string | null;
  consent?: boolean;
  notes?: string | null;
  status?: string;
  owner_agent?: string;
}): LeadRow {
  const db = getDb();
  const ref = makeRef();
  db.prepare(
    `INSERT INTO leads (ref, name, phone, email, area, address, lat, lng, items_summary,
       data_bearing, preferred_date, channel, source_path, consent, notes, status, owner_agent)
     VALUES (@ref, @name, @phone, @email, @area, @address, @lat, @lng, @items_summary,
       @data_bearing, @preferred_date, @channel, @source_path, @consent, @notes, @status, @owner_agent)`,
  ).run({
    ref,
    name: input.name ?? null,
    phone: input.phone ?? null,
    email: input.email ?? null,
    area: input.area ?? null,
    address: input.address ?? null,
    lat: input.lat ?? null,
    lng: input.lng ?? null,
    items_summary: input.items_summary ?? null,
    data_bearing: input.data_bearing ? 1 : 0,
    preferred_date: input.preferred_date ?? null,
    channel: input.channel ?? "webchat",
    source_path: input.source_path ?? null,
    consent: input.consent ? 1 : 0,
    notes: input.notes ?? null,
    status: input.status ?? "new",
    owner_agent: input.owner_agent ?? "ananya",
  });
  return getLeadByRef(ref)!;
}

export function getLeadByRef(ref: string): LeadRow | undefined {
  return getDb().prepare("SELECT * FROM leads WHERE ref = ?").get(ref) as LeadRow | undefined;
}

export function getLead(id: number): LeadRow | undefined {
  return getDb().prepare("SELECT * FROM leads WHERE id = ?").get(id) as LeadRow | undefined;
}

export function getLeadByPhone(phone: string): LeadRow | undefined {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 8) return undefined;
  return getDb()
    .prepare("SELECT * FROM leads WHERE replace(replace(phone,' ',''),'+','') LIKE ? ORDER BY id DESC LIMIT 1")
    .get(`%${digits}`) as LeadRow | undefined;
}

export function updateLead(id: number, patch: Partial<LeadRow>): LeadRow {
  const db = getDb();
  const allowed = [
    "name", "phone", "email", "area", "address", "lat", "lng", "items_summary", "data_bearing",
    "preferred_date", "value_band", "status", "owner_agent", "completeness", "consent", "notes",
    "next_action", "next_action_at", "source_path", "channel", "nudge_count",
  ];
  const fields = Object.keys(patch).filter((key) => allowed.includes(key));
  if (fields.length) {
    const setSql = fields.map((field) => `${field} = @${field}`).join(", ");
    db.prepare(
      `UPDATE leads SET ${setSql}, updated_at = datetime('now'), last_activity_at = datetime('now') WHERE id = @id`,
    ).run({ ...patch, id });
  }
  return getLead(id)!;
}

export function touchLead(id: number): void {
  getDb().prepare("UPDATE leads SET last_activity_at = datetime('now') WHERE id = ?").run(id);
}

export interface LeadFilters {
  status?: string;
  owner?: string;
  q?: string;
  limit?: number;
}

export function listLeads(filters: LeadFilters = {}): LeadRow[] {
  const where: string[] = [];
  const params: Record<string, unknown> = {};
  if (filters.status) {
    where.push("status = @status");
    params.status = filters.status;
  }
  if (filters.owner) {
    where.push("owner_agent = @owner");
    params.owner = filters.owner;
  }
  if (filters.q) {
    where.push("(name LIKE @q OR phone LIKE @q OR ref LIKE @q OR area LIKE @q OR items_summary LIKE @q)");
    params.q = `%${filters.q}%`;
  }
  params.limit = filters.limit ?? 200;
  const sql = `SELECT * FROM leads ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY
    CASE status WHEN 'escalated' THEN 0 WHEN 'new' THEN 1 WHEN 'qualifying' THEN 2 ELSE 3 END,
    created_at DESC LIMIT @limit`;
  return getDb().prepare(sql).all(params) as LeadRow[];
}

export function countLeadsByStatus(): Record<string, number> {
  const rows = getDb().prepare("SELECT status, COUNT(*) AS c FROM leads GROUP BY status").all() as {
    status: string;
    c: number;
  }[];
  return Object.fromEntries(rows.map((row) => [row.status, row.c]));
}

/* --------------------------------------------------------------- messages -- */

export function addMessage(leadId: number, role: MessageRow["role"], body: string, agent?: string): MessageRow {
  const db = getDb();
  const info = db
    .prepare("INSERT INTO messages (lead_id, role, agent, body) VALUES (?, ?, ?, ?)")
    .run(leadId, role, agent ?? null, body);
  touchLead(leadId);
  return db.prepare("SELECT * FROM messages WHERE id = ?").get(info.lastInsertRowid) as MessageRow;
}

export function listMessages(leadId: number): MessageRow[] {
  return getDb().prepare("SELECT * FROM messages WHERE lead_id = ? ORDER BY id").all(leadId) as MessageRow[];
}

export function addImage(leadId: number, filename: string, mime: string, bytes: number): ImageRow {
  const db = getDb();
  const info = db
    .prepare("INSERT INTO images (lead_id, filename, mime, bytes) VALUES (?, ?, ?, ?)")
    .run(leadId, filename, mime, bytes);
  return db.prepare("SELECT * FROM images WHERE id = ?").get(info.lastInsertRowid) as ImageRow;
}

export function listImages(leadId: number): ImageRow[] {
  return getDb().prepare("SELECT * FROM images WHERE lead_id = ? ORDER BY id").all(leadId) as ImageRow[];
}

export function countImages(): number {
  return (getDb().prepare("SELECT COUNT(*) AS c FROM images").get() as { c: number }).c;
}

/* -------------------------------------------------------------- schedules -- */

export function createSchedule(input: {
  lead_id: number;
  slot_date: string;
  slot_window: string;
  zone: string;
  proposed_by?: string;
  notes?: string | null;
}): ScheduleRow {
  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO schedules (lead_id, slot_date, slot_window, zone, proposed_by, notes)
       VALUES (@lead_id, @slot_date, @slot_window, @zone, @proposed_by, @notes)`,
    )
    .run({
      lead_id: input.lead_id,
      slot_date: input.slot_date,
      slot_window: input.slot_window,
      zone: input.zone,
      proposed_by: input.proposed_by ?? "vishnu",
      notes: input.notes ?? null,
    });
  return db.prepare("SELECT * FROM schedules WHERE id = ?").get(info.lastInsertRowid) as ScheduleRow;
}

export function listSchedules(status?: string): (ScheduleRow & { lead_ref: string; lead_name: string | null; phone: string | null; area: string | null })[] {
  const sql = `SELECT s.*, l.ref AS lead_ref, l.name AS lead_name, l.phone, l.area
    FROM schedules s JOIN leads l ON l.id = s.lead_id
    ${status ? "WHERE s.status = ?" : ""}
    ORDER BY s.slot_date ASC, s.id DESC LIMIT 200`;
  return (status ? getDb().prepare(sql).all(status) : getDb().prepare(sql).all()) as never;
}

export function getScheduleForLead(leadId: number): ScheduleRow | undefined {
  return getDb()
    .prepare("SELECT * FROM schedules WHERE lead_id = ? ORDER BY id DESC LIMIT 1")
    .get(leadId) as ScheduleRow | undefined;
}

export function setScheduleStatus(id: number, status: ScheduleRow["status"], approvedBy?: string): void {
  getDb()
    .prepare(
      `UPDATE schedules SET status = ?, approved_by = COALESCE(?, approved_by),
       approved_at = CASE WHEN ? = 'approved' THEN datetime('now') ELSE approved_at END WHERE id = ?`,
    )
    .run(status, approvedBy ?? null, status, id);
}

/* -------------------------------------------------------------- callbacks -- */

export function createCallback(leadId: number, dueAt: string, reason: string, createdBy = "disha"): CallbackRow {
  const db = getDb();
  const info = db
    .prepare("INSERT INTO callbacks (lead_id, due_at, reason, created_by) VALUES (?, ?, ?, ?)")
    .run(leadId, dueAt, reason, createdBy);
  return db.prepare("SELECT * FROM callbacks WHERE id = ?").get(info.lastInsertRowid) as CallbackRow;
}

export function listCallbacks(status = "open"): (CallbackRow & { lead_ref: string; lead_name: string | null; phone: string | null })[] {
  return getDb()
    .prepare(
      `SELECT c.*, l.ref AS lead_ref, l.name AS lead_name, l.phone
       FROM callbacks c JOIN leads l ON l.id = c.lead_id
       WHERE c.status = ? ORDER BY c.due_at ASC LIMIT 100`,
    )
    .all(status) as never;
}

export function closeCallback(id: number): void {
  getDb().prepare("UPDATE callbacks SET status = 'done' WHERE id = ?").run(id);
}

/* ----------------------------------------------------------------- events -- */

export function addEvent(leadId: number | null, agent: string, action: string, detail = ""): EventRow {
  const db = getDb();
  const info = db
    .prepare("INSERT INTO events (lead_id, agent, action, detail) VALUES (?, ?, ?, ?)")
    .run(leadId, agent, action, detail);
  return db.prepare("SELECT * FROM events WHERE id = ?").get(info.lastInsertRowid) as EventRow;
}

export function listEvents(leadId: number): EventRow[] {
  return getDb().prepare("SELECT * FROM events WHERE lead_id = ? ORDER BY id DESC").all(leadId) as EventRow[];
}

export function recentEvents(limit = 30): EventRow[] {
  return getDb().prepare("SELECT * FROM events ORDER BY id DESC LIMIT ?").all(limit) as EventRow[];
}

/* ---------------------------------------------------------------- reports -- */

export function pipelineMetrics(): {
  byStatus: Record<string, number>;
  total: number;
  slaBreaches: number;
  pendingApprovals: number;
  openCallbacks: number;
  collectedThisWeek: number;
  images: number;
} {
  const db = getDb();
  const byStatus = countLeadsByStatus();
  const total = Object.values(byStatus).reduce((sum, value) => sum + value, 0);
  const slaBreaches = (
    db
      .prepare(
        `SELECT COUNT(*) AS c FROM leads
         WHERE next_action_at IS NOT NULL AND next_action_at < datetime('now')
           AND status NOT IN ('collected','closed_won','rejected','escalated')`,
      )
      .get() as { c: number }
  ).c;
  const pendingApprovals = (
    db.prepare("SELECT COUNT(*) AS c FROM schedules WHERE status = 'proposed'").get() as { c: number }
  ).c;
  const openCallbacks = (
    db.prepare("SELECT COUNT(*) AS c FROM callbacks WHERE status = 'open'").get() as { c: number }
  ).c;
  const collectedThisWeek = (
    db
      .prepare("SELECT COUNT(*) AS c FROM schedules WHERE status = 'collected' AND approved_at >= datetime('now','-7 days')")
      .get() as { c: number }
  ).c;
  return {
    byStatus,
    total,
    slaBreaches,
    pendingApprovals,
    openCallbacks,
    collectedThisWeek,
    images: countImages(),
  };
}

export function overdueLeads(): LeadRow[] {
  return getDb()
    .prepare(
      `SELECT * FROM leads
       WHERE next_action_at IS NOT NULL AND next_action_at < datetime('now')
         AND status NOT IN ('collected','closed_won','rejected','escalated')
       ORDER BY next_action_at ASC LIMIT 100`,
    )
    .all() as LeadRow[];
}

/* --------------------------------------------------------------- bookings -- */

export function createBooking(input: {
  name: string;
  phone: string;
  city: string;
  items: string;
  address?: string | null;
  preferred_date?: string | null;
  notes?: string | null;
  source_path?: string | null;
}): BookingRow {
  const db = getDb();
  const ref = makeRef("BK");
  db.prepare(
    `INSERT INTO bookings (reference, name, phone, city, items, address, preferred_date, notes, source_path)
     VALUES (@reference, @name, @phone, @city, @items, @address, @preferred_date, @notes, @source_path)`,
  ).run({
    reference: ref,
    name: input.name,
    phone: input.phone,
    city: input.city,
    items: input.items,
    address: input.address ?? null,
    preferred_date: input.preferred_date ?? null,
    notes: input.notes ?? null,
    source_path: input.source_path ?? null,
  });
  return db.prepare("SELECT * FROM bookings WHERE reference = ?").get(ref) as BookingRow;
}

export function listBookings(limit = 100): BookingRow[] {
  return getDb().prepare("SELECT * FROM bookings ORDER BY created_at DESC LIMIT ?").all(limit) as BookingRow[];
}

export function setBookingStatus(id: number, status: string): void {
  getDb().prepare("UPDATE bookings SET status = ? WHERE id = ?").run(status, id);
}

/* ---------------------------------------------------------------- routing -- */

export interface RouteOverrideRow {
  path: string;
  indexable: number;
  priority: number | null;
  updated_at: string;
}

export function getOverrides(): Map<string, RouteOverrideRow> {
  const rows = getDb().prepare("SELECT * FROM route_overrides").all() as RouteOverrideRow[];
  return new Map(rows.map((row) => [row.path, row]));
}

export function setOverride(path: string, indexable: boolean, priority: number | null): void {
  getDb()
    .prepare(
      `INSERT INTO route_overrides (path, indexable, priority, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(path) DO UPDATE SET indexable = excluded.indexable,
         priority = excluded.priority, updated_at = excluded.updated_at`,
    )
    .run(path, indexable ? 1 : 0, priority);
}

export function clearOverride(path: string): void {
  getDb().prepare("DELETE FROM route_overrides WHERE path = ?").run(path);
}


// ── Public questions (UGC) ──────────────────────────────────────────────────
export interface QuestionRow {
  id: number;
  name: string | null;
  area: string | null;
  item: string | null;
  body: string;
  consent: number;
  source_path: string | null;
  status: string;
  created_at: string;
  published_at: string | null;
}

export function createQuestion(input: {
  name?: string;
  area?: string;
  item?: string;
  body: string;
  consent: boolean;
  sourcePath?: string;
}): number {
  const result = getDb()
    .prepare(
      `INSERT INTO questions (name, area, item, body, consent, source_path)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.name ?? null,
      input.area ?? null,
      input.item ?? null,
      input.body,
      input.consent ? 1 : 0,
      input.sourcePath ?? null,
    );
  return Number(result.lastInsertRowid);
}

export function listQuestions(status?: string): QuestionRow[] {
  const db = getDb();
  return (status
    ? db.prepare("SELECT * FROM questions WHERE status = ? ORDER BY created_at DESC").all(status)
    : db.prepare("SELECT * FROM questions ORDER BY created_at DESC").all()) as unknown as QuestionRow[];
}

export function setQuestionStatus(id: number, status: "published" | "rejected"): void {
  getDb()
    .prepare("UPDATE questions SET status = ?, published_at = CASE WHEN ? = 'published' THEN datetime('now') ELSE published_at END WHERE id = ?")
    .run(status, status, id);
}
