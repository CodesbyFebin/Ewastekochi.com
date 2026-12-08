// Email notifications via Resend.
// Falls back to console.log when RESEND_API_KEY is unset (dev mode).

interface EmailTemplate { subject: string; html: string; }

const FROM = process.env.RESEND_FROM ?? "hello@ewastekochi.com";

async function send(to: string, template: EmailTemplate): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[email] (dev mode) To: ${to} Subject: ${template.subject}`);
    return;
  }

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from: FROM,
      to,
      subject: template.subject,
      html: template.html,
    }),
  });
}

export async function sendLeadConfirmation(opts: {
  ref: string; name: string | null; phone: string; area: string | null;
}): Promise<void> {
  await send("ops@ewastekochi.com", {
    subject: `New pickup lead — ${opts.ref}`,
    html: `<h2>New lead captured</h2>
      <ul>
        <li><strong>Reference:</strong> ${opts.ref}</li>
        <li><strong>Name:</strong> ${opts.name ?? "—"}</li>
        <li><strong>Phone:</strong> ${opts.phone}</li>
        <li><strong>Area:</strong> ${opts.area ?? "—"}</li>
      </ul>
      <p>View in admin: <a href="https://www.ewastekochi.com/admin/leads/">Open dashboard</a></p>`,
  });
}

export async function sendCertificateIssued(opts: {
  customerEmail: string; customerName: string; certRef: string; certUrl: string;
}): Promise<void> {
  await send(opts.customerEmail, {
    subject: `Your Certificate of Destruction — ${opts.certRef}`,
    html: `<div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;">
      <div style="background:#059669;color:#fff;padding:20px;border-radius:8px 8px 0 0;">
        <h1 style="margin:0;font-size:20px;">Certificate Ready</h1>
      </div>
      <div style="padding:32px;border:1px solid #e2e8f0;border-top:none;">
        <p>Hi ${opts.customerName},</p>
        <p>Your certificate of destruction has been issued.</p>
        <p style="margin:24px 0;">
          <a href="${opts.certUrl}" style="background:#059669;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;">
            Download PDF
          </a>
        </p>
        <p style="font-size:13px;color:#64748b;">Reference: ${opts.certRef}</p>
      </div>
      <div style="font-size:12px;color:#94a3b8;text-align:center;padding:16px;">
        Ewaste Kochi · www.ewastekochi.com · Kochi, Kerala
      </div>
    </div>`,
  });
}

export async function sendNpsRequest(opts: {
  phone: string; token: string;
}): Promise<void> {
  // NPS is sent via WhatsApp, not email — but we log it
  console.log(`[nps] Survey link sent to ${opts.phone}: https://www.ewastekochi.com/nps/${opts.token}`);
}
