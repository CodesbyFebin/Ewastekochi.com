# Enterprise Layer — Ewaste Kochi

This branch adds the enterprise/commerce layer on top of the existing 837-page Astro platform.

## What's added

### Database (SQLite, additive)

6 new tables in `src/lib/db-enterprise.ts`:
- `payments` — Razorpay order tracking
- `certificates` — ITAD certificates of destruction
- `invoices` — GST invoices
- `nps_surveys` — Customer NPS surveys
- `referral_codes` — Referral code registry
- `referrals` — Referral conversions

All tables are created on first access via `ensureEnterpriseTables()` — no migration script needed.

### Library files

| File | Purpose | Dev fallback |
|------|---------|-------------|
| `src/lib/payments.ts` | Razorpay order creation, signature verification, webhook | Stub mode (auto-marks as paid) |
| `src/lib/certificates.ts` | Issue + render certificate of destruction (HTML/PDF) | Full HTML template always works |
| `src/lib/email.ts` | Resend email notifications | Console.log |
| `src/lib/gst.ts` | CGST/SGST/IGST calculation + GSTIN validation | Always works |
| `src/lib/carbon.ts` | CO2 impact calculator (EPA WARM factors) | Always works |

### API routes (all server-rendered)

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/payments/create-order` | POST | — | Create Razorpay order |
| `/api/payments/verify` | POST | — | Verify payment signature |
| `/api/payments/webhook` | POST | webhook sig | Razorpay webhook handler |
| `/api/certificates/[id]` | GET | — | View certificate (printable HTML) |
| `/api/certificates/[id]` | POST | admin | Issue certificate for lead |
| `/api/invoices/generate` | POST | admin | Generate GST invoice |
| `/api/nps` | POST | token | Submit NPS survey |
| `/api/nps/create` | POST | admin | Create NPS survey for lead |

### Pages

| Page | Auth | Purpose |
|------|------|---------|
| `/nps/[token]/` | token | Public NPS survey (0-10 rating) |
| `/admin/certificates/` | admin | List + issue certificates |
| `/admin/invoices/` | admin | List + generate GST invoices |

### Environment variables (all optional)

```bash
# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Email (Resend)
RESEND_API_KEY=
RESEND_FROM=hello@ewastekochi.com

# GST invoicing
EWASTE_GSTIN=32XXXXXXXXXXX1Z5
EWASTE_LEGAL_NAME=Ewaste Kochi
EWASTE_ADDRESS=710A Hill Palace Road, Thrippunithura, Ernakulam 682301

# Session (existing, used by auth.ts)
SESSION_SECRET=dev-only-insecure-secret-change-me
```

## Integration with existing code

This branch is **additive** — no existing files are modified.

- Uses existing `getDb()` from `src/lib/db.ts` for SQLite access
- Uses existing `isAuthed()` from `src/lib/auth.ts` for admin auth
- Uses existing `getLead()` and `addEvent()` from `src/lib/db.ts`
- Uses existing `listLeads()` for admin lead lists

## Testing

Dev mode (no env vars set):
```bash
npm run dev
# Visit /admin/certificates/ → issue cert → view at /api/certificates/1
# Visit /admin/invoices/ → generate invoice → appears in list
# POST /api/payments/create-order → returns stub order (auto-paid)
```

Production mode (with Razorpay + Resend):
```bash
# Set all env vars, build, deploy
# Real Razorpay orders created, real emails sent
```

## Roadmap (not in this PR)

- WhatsApp Business API templates (currently have webhook, not templates)
- Driver mobile UI
- Inventory management
- Buyer marketplace with bidding
- Compliance auto-filings (CPCB/KSPCB)
- Multi-city subdomain detection
- Multi-tenant white-label
