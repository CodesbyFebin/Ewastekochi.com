// Carbon impact calculator.
// Per-SKU CO2 equivalent saved (kg) when properly recycled vs landfill.
// Sources: EPA WARM model, UN E-waste Coalition.

const CARBON_KG_PER_SKU: Record<string, number> = {
  laptop: 12.5, desktop: 18.0, monitor: 8.5, printer: 5.2, router: 1.8,
  cables: 0.5, ups: 7.0, "inverter-battery": 9.5, "lithium-battery": 3.5,
  phone: 4.2, tablet: 5.8, server: 25.0, "hard-drive": 1.5, cctv: 3.0,
  tv: 11.0, "office-it-scrap": 15.0, "mixed-e-waste": 2.0,
};

export interface CarbonImpact {
  totalKgCO2Saved: number;
  equivalentTrees: number;
  equivalentCarKm: number;
  equivalentSmartphoneCharges: number;
  perItem: { sku: string; qty: number; kgSaved: number }[];
}

export function calculateCarbonImpact(items: { sku: string; qty: number }[]): CarbonImpact {
  const perItem = items.map(i => ({
    sku: i.sku, qty: i.qty,
    kgSaved: (CARBON_KG_PER_SKU[i.sku] ?? 1) * i.qty,
  }));
  const totalKgCO2Saved = perItem.reduce((sum, i) => sum + i.kgSaved, 0);
  return {
    totalKgCO2Saved,
    equivalentTrees: Math.round(totalKgCO2Saved / 21),
    equivalentCarKm: Math.round(totalKgCO2Saved / 0.18),
    equivalentSmartphoneCharges: Math.round(totalKgCO2Saved / 0.005),
    perItem,
  };
}

export function formatImpact(kg: number): string {
  if (kg < 100) return `${kg.toFixed(1)} kg CO₂ saved`;
  if (kg < 1000) return `${Math.round(kg)} kg CO₂ saved`;
  return `${(kg / 1000).toFixed(1)} tonnes CO₂ saved`;
}
