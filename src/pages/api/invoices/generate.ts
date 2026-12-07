import type { APIRoute } from "astro";
import { isAuthed } from "../../../lib/auth";
import { getLead } from "../../../lib/db";
import { createInvoice } from "../../../lib/db-enterprise";
import { computeGst, validateGstin } from "../../../lib/gst";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAuthed(cookies)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const leadId = body.leadId ? Number(body.leadId) : null;
  const subtotalPaise = Number(body.subtotalPaise);
  const customerGstin = body.customerGstin ?? null;
  const customerAddress = body.customerAddress ?? null;

  if (!subtotalPaise || subtotalPaise < 0) {
    return new Response(JSON.stringify({ error: "subtotalPaise required" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  if (customerGstin && !validateGstin(customerGstin)) {
    return new Response(JSON.stringify({ error: "Invalid GSTIN format" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  let customerName = body.customerName ?? "Customer";
  let customerPhone = body.customerPhone ?? "";

  if (leadId) {
    const lead = getLead(leadId);
    if (lead) {
      customerName = lead.name ?? customerName;
      customerPhone = lead.phone ?? customerPhone;
    }
  }

  const vendorGstin = process.env.EWASTE_GSTIN ?? "32XXXXX0000X0Z0";
  const gst = computeGst({ subtotalPaise, customerGstin, vendorGstin });

  const invoice = createInvoice({
    leadId, customerName, customerPhone,
    customerGstin, customerAddress,
    subtotalPaise,
    cgstPaise: gst.cgstPaise, sgstPaise: gst.sgstPaise, igstPaise: gst.igstPaise,
    totalPaise: gst.totalPaise,
  });

  return new Response(JSON.stringify({
    ok: true,
    invoiceId: invoice.id,
    number: invoice.number,
    totalPaise: invoice.total_paise,
    pdfUrl: `https://www.ewastekochi.com/admin/invoices/`,
  }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
};
