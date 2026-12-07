# Security policy

## Reporting a vulnerability

Email **info@ewastekochi.com** with the subject line `SECURITY`. Please include the
URL, what you did, and what you observed.

Do not open a public issue for a vulnerability, and do not test against the live
site with real customer data.

**Response:** we aim to acknowledge within two working days and to fix anything
that exposes customer data within seven. We will tell you what was changed.

**Safe harbour:** research carried out in good faith under this policy — against
your own account, without degrading the service or accessing data that is not
yours — will not be pursued.

## What this project handles

- Lead records: name, phone, area, item list, optional photos and location
- Question submissions, held as pending until approved
- No payment data, no passwords for customer accounts (there are no customer accounts)

## Measures in place

- SQLite through `node:sqlite`; the database file is not served, and uploaded
  photos are served through an authenticated route
- Session cookie for `/admin/`, with the admin area excluded from robots and the sitemap
- Content-Security-Policy without `unsafe-eval`; `frame-ancestors 'none'`
- Rate limiting on the public question and booking endpoints
- Server-side validation and length caps on every public field

## Out of scope

- Denial of service
- Reports from automated scanners with no working proof of concept
- Issues in third-party services (Hostinger, GitHub, WhatsApp)
