import type { APIRoute } from "astro";
import { issueCertificate, generateCertificateHtml, getCert } from "../../../lib/certificates";
import { isAuthed } from "../../../lib/auth";
import { addEvent } from "../../../lib/db";

export const prerender = false;

// GET — view certificate as printable HTML
export const GET: APIRoute = async ({ params, cookies }) => {
  const id = Number(params.id);
  if (!id) return new Response("Not found", { status: 404 });

  const cert = getCert(id);
  if (!cert) return new Response("Certificate not found", { status: 404 });

  const html = generateCertificateHtml(cert);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
};

// POST — issue a new certificate (admin only)
export const POST: APIRoute = async ({ params, request, cookies }) => {
  if (!isAuthed(cookies)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const leadId = Number(params.id);
  if (!leadId) return new Response("Invalid lead ID", { status: 400 });

  const body = await request.json().catch(() => ({}));
  const signedBy = body.signedBy ?? "Ewaste Kochi";

  try {
    const cert = issueCertificate(leadId, signedBy);
    addEvent(leadId, "admin", "certificate_issued", `Ref: ${cert.cert_ref}`);

    return new Response(JSON.stringify({
      ok: true,
      certId: cert.id,
      certRef: cert.cert_ref,
      url: `https://www.ewastekochi.com/api/certificates/${cert.id}`,
    }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
};
