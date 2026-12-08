// PDF certificate of destruction generator.
// Uses marked + a simple HTML-to-PDF approach via response headers.
// In production, swap for @react-pdf/renderer or puppeteer.

import { createCertificate, getCertificate, type CertificateRow } from "./db-enterprise";
import { getLead } from "./db";

export function issueCertificate(leadId: number, signedBy: string): CertificateRow {
  const lead = getLead(leadId);
  if (!lead) throw new Error("Lead not found");

  const items = lead.items_summary ?? "Items from pickup";
  const serials = lead.notes ?? null;

  const cert = createCertificate(leadId, items, serials, signedBy);
  return cert;
}

export function generateCertificateHtml(cert: CertificateRow): string {
  const lead = getLead(cert.lead_id);
  const customerName = lead?.name ?? "Customer";
  const items = cert.items_destroyed;
  const serials = cert.serial_numbers ?? "—";
  const issuedDate = new Date(cert.issued_at).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric",
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Certificate of Destruction — ${cert.cert_ref}</title>
<style>
  body { font-family: Georgia, serif; padding: 60px; color: #0f172a; max-width: 800px; margin: 0 auto; }
  .header { text-align: center; border-bottom: 3px solid #059669; padding-bottom: 20px; margin-bottom: 40px; }
  .header h1 { color: #059669; font-size: 28px; margin: 0; }
  .header p { color: #64748b; font-size: 14px; margin: 4px 0 0; }
  .ref { text-align: right; font-size: 12px; color: #64748b; margin-bottom: 30px; }
  .section { margin-bottom: 30px; }
  .section h2 { font-size: 14px; text-transform: uppercase; color: #64748b; margin: 0 0 8px; }
  .section p { font-size: 16px; margin: 0; }
  .items { width: 100%; border-collapse: collapse; margin: 20px 0; }
  .items th, .items td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; font-size: 14px; }
  .items th { background: #f1f5f9; }
  .declaration { background: #ecfdf5; border-left: 4px solid #059669; padding: 20px; margin: 30px 0; font-size: 14px; line-height: 1.6; }
  .signature { margin-top: 60px; display: flex; justify-content: space-between; }
  .sig-block { border-top: 1px solid #0f172a; padding-top: 8px; width: 250px; font-size: 13px; }
  .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 16px; }
</style>
</head>
<body>
  <div class="header">
    <h1>Certificate of Destruction</h1>
    <p>Ewaste Kochi · Authorized E-Waste Recycler · Kochi, Kerala</p>
  </div>

  <div class="ref">Reference: ${cert.cert_ref} · Issued: ${issuedDate}</div>

  <div class="section">
    <h2>Issued To</h2>
    <p><strong>${customerName}</strong></p>
  </div>

  <div class="section">
    <h2>Destruction Method</h2>
    <p>${cert.method}</p>
  </div>

  <div class="section">
    <h2>Items Destroyed</h2>
    <table class="items">
      <tr><th>Description</th><th>Serial / ID</th></tr>
      <tr><td>${items}</td><td>${serials}</td></tr>
    </table>
  </div>

  <div class="declaration">
    <p><strong>Declaration:</strong> We certify that the above items were received from the named customer,
    data-bearing storage was securely destroyed using ${cert.method}, and materials were processed
    at an authorized recycling facility in compliance with the E-Waste (Management) Rules, 2022.</p>
  </div>

  <div class="signature">
    <div class="sig-block">
      Authorized Signatory<br/>
      <strong>${cert.signed_by}</strong><br/>
      Ewaste Kochi
    </div>
    <div class="sig-block">
      Date: ${issuedDate}<br/>
      Place: Kochi, Kerala
    </div>
  </div>

  <div class="footer">
    This is a computer-generated certificate. HSN Code: 9989 (Sewage and Waste Collection, Treatment and Disposal Services).<br/>
    Verify authenticity at www.ewastekochi.com · Reference: ${cert.cert_ref}
  </div>
</body>
</html>`;
}

export function getCert(id: number): CertificateRow | undefined {
  return getCertificate(id);
}
