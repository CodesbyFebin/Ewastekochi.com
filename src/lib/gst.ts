// GST calculation for invoices.
// 18% GST on waste management services (HSN 9989).
// Intra-state: CGST 9% + SGST 9%. Inter-state: IGST 18%.

const GST_RATE = 0.18;
const KERALA_STATE_CODE = "32";

export function validateGstin(gstin: string): boolean {
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin);
}

export function getStateCode(gstin?: string): string {
  return gstin ? gstin.slice(0, 2) : KERALA_STATE_CODE;
}

export function computeGst(opts: {
  subtotalPaise: number;
  customerGstin?: string;
  vendorGstin: string;
}): {
  cgstPaise: number; sgstPaise: number; igstPaise: number; totalPaise: number;
} {
  const vendorState = getStateCode(opts.vendorGstin);
  const customerState = getStateCode(opts.customerGstin);
  const isInterState = customerState !== vendorState;

  const gst = Math.round(opts.subtotalPaise * GST_RATE);

  if (isInterState) {
    return { cgstPaise: 0, sgstPaise: 0, igstPaise: gst, totalPaise: opts.subtotalPaise + gst };
  }

  const half = Math.round(gst / 2);
  return { cgstPaise: half, sgstPaise: gst - half, igstPaise: 0, totalPaise: opts.subtotalPaise + gst };
}

export function formatINR(paise: number): string {
  const sign = paise < 0 ? "-" : "";
  return `${sign}₹${(Math.abs(paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
