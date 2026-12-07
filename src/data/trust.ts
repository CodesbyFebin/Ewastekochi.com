// Certification and rating claims.
//
// The reference design (EWASTEKOCHI_REFERENCE.pdf) shows ISO 14001:2015,
// ISO 9001:2015, CPCB authorisation, R2, a 4.9/5 rating from 124 reviews and
// figures like "1200+ tonnes recycled". None of those documents were supplied,
// and src/data/site.ts documents a policy of no structured certification claims
// until they are.
//
// Add an entry here ONLY when you can produce the certificate on request. The
// TrustStrip component renders whatever is listed — nothing is hard-coded into
// the page templates.
export interface VerifiedClaim {
  label: string;
  /** Issuer, shown as a subtitle. */
  issuer?: string;
  /** Where the claim can be checked. */
  verifyUrl?: string;
}

export const VERIFIED_CERTIFICATIONS: VerifiedClaim[] = [];

export const VERIFIED_STATS: { value: string; label: string }[] = [];

export const RATING: { value: number; count: number; source: string } | null = null;
