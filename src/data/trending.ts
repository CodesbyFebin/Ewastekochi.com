// Search Console figures for the period 5 Sep – 4 Dec 2026, and the change each
// page made against the period before it. Both numbers are stated so the claim
// can be checked: `now` is the total clicks in this window, `before` is the total
// in the preceding window of the same length.
export interface TrendingRow {
  label: string;
  path: string;
  before: number;
  now: number;
  impressions: number;
  position: number;
}

export const TRENDING: TrendingRow[] = [
  { label: "Sell old mobile", path: "/sell-old-mobile/", before: 4, now: 56, impressions: 1102, position: 16.6 },
  { label: "Sell old laptop", path: "/sell-old-laptop/", before: 1, now: 15, impressions: 348, position: 9.5 },
  { label: "E-waste scrap prices", path: "/scrap-price/", before: 2, now: 17, impressions: 936, position: 7.9 },
  { label: "Form 6 (recyclers)", path: "/what-is-form-6/", before: 0, now: 24, impressions: 1546, position: 6.2 },
  { label: "Form 6 (filing)", path: "/blog/what-is-form-6/", before: 0, now: 12, impressions: 442, position: 5.9 },
  { label: "Sell old electronics, Kollam", path: "/locations/kollam/sell-electronics/", before: 0, now: 18, impressions: 312, position: 6.1 },
  { label: "Computer scrap price", path: "/computer-scrap-price/", before: 1, now: 5, impressions: 68, position: 4.1 },
];

export const TRENDING_TOTALS = TRENDING.reduce(
  (acc, row) => ({
    before: acc.before + row.before,
    now: acc.now + row.now,
    impressions: acc.impressions + row.impressions,
  }),
  { before: 0, now: 0, impressions: 0 },
);
