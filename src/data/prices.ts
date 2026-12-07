// Indicative scrap bands, taken from the business's own published price list in
// EWASTEKOCHI_REFERENCE.pdf. They are ranges, not offers: the confirmed figure is
// set at inspection, because condition and model decide it.
export interface PriceBand {
  item: string;
  low: number;
  high: number;
  note?: string;
}

export const SCRAP_BANDS: PriceBand[] = [
  { item: "Laptop", low: 1500, high: 4000, note: "working devices; dead units are recycling only" },
  { item: "Desktop (complete)", low: 800, high: 2500 },
  { item: "Server", low: 5000, high: 25000, note: "depends on generation, drives and completeness" },
  { item: "Hard disk drive", low: 150, high: 400, note: "data destroyed before resale" },
  { item: "SSD", low: 300, high: 900 },
  { item: "RAM", low: 50, high: 300 },
  { item: "Motherboard", low: 300, high: 1000 },
  { item: "Graphics card", low: 500, high: 2500 },
  { item: "Mobile phone", low: 300, high: 5000, note: "screen and battery health decide it" },
  { item: "Printer", low: 300, high: 1000 },
  { item: "UPS", low: 800, high: 2500 },
  { item: "Battery (SMF)", low: 300, high: 1200, note: "lead-acid; lithium handled separately" },
];

export const PICKUP_PLANS = [
  {
    name: "Home & individual",
    price: "Free",
    detail: "Doorstep collection across Kochi and Ernakulam district for eligible household items.",
    includes: ["Item list checked before the visit", "Data-bearing devices separated", "Buyback quote where the device still works"],
  },
  {
    name: "Business & office",
    price: "From ₹499 per pickup",
    detail: "Scheduled collection for offices and small businesses, priced by volume and access.",
    includes: ["Inventory with serials", "Per-device destruction record", "Single visit for the batch"],
  },
  {
    name: "ITAD project",
    price: "Quoted per project",
    detail: "Full asset disposition: audit, destruction, value recovery and a reconciliation set.",
    includes: ["Asset register reconciliation", "Destruction certificates", "Value recovery on working units"],
  },
  {
    name: "Bulk & corporate",
    price: "Quoted per site",
    detail: "Multi-site and multi-branch collection, scheduled around your dates.",
    includes: ["Branch-wise lists", "Consolidated reporting", "Dedicated coordinator"],
  },
];

export function inr(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}
