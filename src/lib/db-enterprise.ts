// Enterprise-layer database extensions.
// Adds tables for payments, certificates, invoices, NPS, referrals.
// Uses the same node:sqlite pattern as db.ts — runs on first access.

import { getDb } from "./db";
import { randomBytes } from "node:crypto";

let migrated = false;

export function ensureEnterpriseTables(): void {
  if (migrated) return;
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER,
      razorpay_order_id TEXT UNIQUE,
      razorpay_payment_id TEXT,
      razorpay_signature TEXT,
      amount_paise INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'created',
      purpose TEXT NOT NULL DEFAULT 'pickup_advance',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      cert_ref TEXT NOT NULL UNIQUE,
      pdf_path TEXT,
      items_destroyed TEXT NOT NULL,
      serial_numbers TEXT,
      method TEXT NOT NULL DEFAULT 'DoD 5220.22-M',
      issued_at TEXT NOT NULL DEFAULT (datetime('now')),
      signed_by TEXT NOT NULL DEFAULT 'Ewaste Kochi'
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER,
      number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_gstin TEXT,
      customer_address TEXT,
      subtotal_paise INTEGER NOT NULL,
      cgst_paise INTEGER DEFAULT 0,
      sgst_paise INTEGER DEFAULT 0,
      igst_paise INTEGER DEFAULT 0,
      total_paise INTEGER NOT NULL,
      hsn_code TEXT DEFAULT '9989',
      payment_status TEXT DEFAULT 'unpaid',
      pdf_path TEXT,
      issued_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS nps_surveys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER,
      phone TEXT NOT NULL,
      token TEXT NOT NULL UNIQUE,
      score INTEGER,
      feedback TEXT,
      category TEXT,
      submitted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS referral_codes (
      code TEXT PRIMARY KEY,
      referrer_phone TEXT NOT NULL,
      uses INTEGER DEFAULT 0,
      reward_paise INTEGER DEFAULT 50000,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS referrals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT,
      referred_phone TEXT NOT NULL,
      lead_id INTEGER,
      status TEXT DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  migrated = true;
}

// ── Payments ──
export interface PaymentRow {
  id: number; lead_id: number | null;
  razorpay_order_id: string; razorpay_payment_id: string | null;
  amount_paise: number; currency: string; status: string;
  purpose: string; created_at: string; paid_at: string | null;
}

export function createPayment(leadId: number | null, amountPaise: number, orderId: string, purpose = "pickup_advance"): PaymentRow {
  ensureEnterpriseTables();
  const db = getDb();
  const info = db.prepare(
    `INSERT INTO payments (lead_id, razorpay_order_id, amount_paise, purpose) VALUES (?, ?, ?, ?)`
  ).run(leadId, orderId, amountPaise, purpose);
  return db.prepare("SELECT * FROM payments WHERE id = ?").get(info.lastInsertRowid) as PaymentRow;
}

export function updatePaymentStatus(orderId: string, status: string, paymentId: string | null): void {
  ensureEnterpriseTables();
  getDb().prepare(
    `UPDATE payments SET status = ?, razorpay_payment_id = ?, paid_at = datetime('now') WHERE razorpay_order_id = ?`
  ).run(status, paymentId, orderId);
}

// ── Certificates ──
export interface CertificateRow {
  id: number; lead_id: number; cert_ref: string;
  pdf_path: string | null; items_destroyed: string;
  serial_numbers: string | null; method: string;
  issued_at: string; signed_by: string;
}

export function createCertificate(leadId: number, itemsDestroyed: string, serialNumbers: string | null, signedBy: string): CertificateRow {
  ensureEnterpriseTables();
  const db = getDb();
  const ref = `EWC-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
  const info = db.prepare(
    `INSERT INTO certificates (lead_id, cert_ref, items_destroyed, serial_numbers, signed_by) VALUES (?, ?, ?, ?, ?)`
  ).run(leadId, ref, itemsDestroyed, serialNumbers, signedBy);
  return db.prepare("SELECT * FROM certificates WHERE id = ?").get(info.lastInsertRowid) as CertificateRow;
}

export function getCertificate(id: number): CertificateRow | undefined {
  ensureEnterpriseTables();
  return getDb().prepare("SELECT * FROM certificates WHERE id = ?").get(id) as CertificateRow | undefined;
}

export function listCertificates(limit = 50): (CertificateRow & { lead_ref: string; lead_name: string | null })[] {
  ensureEnterpriseTables();
  return getDb().prepare(
    `SELECT c.*, l.ref AS lead_ref, l.name AS lead_name FROM certificates c JOIN leads l ON l.id = c.lead_id ORDER BY c.issued_at DESC LIMIT ?`
  ).all(limit) as never;
}

// ── Invoices ──
export interface InvoiceRow {
  id: number; lead_id: number | null; number: string;
  customer_name: string; customer_phone: string;
  customer_gstin: string | null; customer_address: string | null;
  subtotal_paise: number; cgst_paise: number; sgst_paise: number; igst_paise: number;
  total_paise: number; hsn_code: string; payment_status: string;
  pdf_path: string | null; issued_at: string;
}

let invoiceCounter = 0;
export function generateInvoiceNumber(): string {
  const now = new Date();
  const fy = now.getMonth() >= 3
    ? `${now.getFullYear().toString().slice(-2)}${(now.getFullYear() + 1).toString().slice(-2)}`
    : `${(now.getFullYear() - 1).toString().slice(-2)}${now.getFullYear().toString().slice(-2)}`;
  invoiceCounter++;
  return `EWK/${fy}/${String(invoiceCounter).padStart(5, "0")}`;
}

export function createInvoice(input: {
  leadId: number | null; customerName: string; customerPhone: string;
  customerGstin?: string | null; customerAddress?: string | null;
  subtotalPaise: number; cgstPaise: number; sgstPaise: number; igstPaise: number;
  totalPaise: number;
}): InvoiceRow {
  ensureEnterpriseTables();
  const db = getDb();
  const number = generateInvoiceNumber();
  const info = db.prepare(
    `INSERT INTO invoices (lead_id, number, customer_name, customer_phone, customer_gstin, customer_address,
       subtotal_paise, cgst_paise, sgst_paise, igst_paise, total_paise)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    input.leadId, number, input.customerName, input.customerPhone,
    input.customerGstin ?? null, input.customerAddress ?? null,
    input.subtotalPaise, input.cgstPaise, input.sgstPaise, input.igstPaise, input.totalPaise,
  );
  return db.prepare("SELECT * FROM invoices WHERE id = ?").get(info.lastInsertRowid) as InvoiceRow;
}

export function listInvoices(limit = 50): InvoiceRow[] {
  ensureEnterpriseTables();
  return getDb().prepare("SELECT * FROM invoices ORDER BY issued_at DESC LIMIT ?").all(limit) as InvoiceRow[];
}

// ── NPS ──
export interface NpsRow {
  id: number; lead_id: number | null; phone: string;
  token: string; score: number | null; feedback: string | null;
  category: string | null; submitted_at: string | null; created_at: string;
}

export function createNpsSurvey(leadId: number | null, phone: string): NpsRow {
  ensureEnterpriseTables();
  const db = getDb();
  const token = randomBytes(16).toString("hex");
  const info = db.prepare(
    `INSERT INTO nps_surveys (lead_id, phone, token) VALUES (?, ?, ?)`
  ).run(leadId, phone, token);
  return db.prepare("SELECT * FROM nps_surveys WHERE id = ?").get(info.lastInsertRowid) as NpsRow;
}

export function submitNps(token: string, score: number, feedback: string | null): NpsRow | undefined {
  ensureEnterpriseTables();
  const category = score >= 9 ? "promoter" : score >= 7 ? "passive" : "detractor";
  getDb().prepare(
    `UPDATE nps_surveys SET score = ?, feedback = ?, category = ?, submitted_at = datetime('now') WHERE token = ? AND submitted_at IS NULL`
  ).run(score, feedback, category, token);
  return getDb().prepare("SELECT * FROM nps_surveys WHERE token = ?").get(token) as NpsRow | undefined;
}

export function getNpsSurvey(token: string): NpsRow | undefined {
  ensureEnterpriseTables();
  return getDb().prepare("SELECT * FROM nps_surveys WHERE token = ?").get(token) as NpsRow | undefined;
}

export function getNpsStats(): { total: number; promoters: number; passives: number; detractors: number; nps: number } {
  ensureEnterpriseTables();
  const rows = getDb().prepare(
    `SELECT category, COUNT(*) AS c FROM nps_surveys WHERE score IS NOT NULL GROUP BY category`
  ).all() as { category: string; c: number }[];
  const map = Object.fromEntries(rows.map(r => [r.category, r.c]));
  const promoters = map.promoter ?? 0;
  const passives = map.passive ?? 0;
  const detractors = map.detractor ?? 0;
  const total = promoters + passives + detractors;
  return { total, promoters, passives, detractors, nps: total > 0 ? Math.round(((promoters - detractors) / total) * 100) : 0 };
}

// ── Referrals ──
export function createReferralCode(referrerPhone: string): string {
  ensureEnterpriseTables();
  const code = `EWK-${referrerPhone.replace(/\D/g, "").slice(-4)}-${randomBytes(2).toString("hex").toUpperCase()}`;
  getDb().prepare(
    `INSERT OR IGNORE INTO referral_codes (code, referrer_phone) VALUES (?, ?)`
  ).run(code, referrerPhone);
  return code;
}

export function applyReferral(code: string, referredPhone: string, leadId: number): boolean {
  ensureEnterpriseTables();
  const db = getDb();
  const existing = db.prepare("SELECT * FROM referral_codes WHERE code = ?").get(code);
  if (!existing) return false;
  if ((existing as { referrer_phone: string }).referrer_phone === referredPhone) return false;
  db.prepare(
    `INSERT INTO referrals (code, referred_phone, lead_id) VALUES (?, ?, ?)`
  ).run(code, referredPhone, leadId);
  db.prepare("UPDATE referral_codes SET uses = uses + 1 WHERE code = ?").run(code);
  return true;
}
