import type { FootprintResponse, ProductCategory } from "@/lib/contracts";

const KG_CO2_PER_MILE = 0.394;
const KG_CO2_PER_PHONE_CHARGE = 0.008;
const DAILY_DRINKING_WATER_LITERS = 2;
const SHOWER_LITERS_PER_MINUTE = 9.5;

const tips: Record<ProductCategory, string> = {
  apparel: "Wear it longer, repair small damage, and choose cold-water washes.",
  electronics: "Keep it one more year, repair before replacing, and recycle it through a certified program.",
  food_beverage: "Reduce waste first, then choose a lower-impact substitute for repeat purchases.",
  home_goods: "Buy for durability, maintain it well, and prefer repairable or secondhand options.",
  packaging: "Choose reuse or refill when available, then recycle according to local rules.",
  other: "Use it longer, avoid duplicate purchases, and choose a verified lower-impact alternative next time."
};

function rounded(value: number, precision = 1) {
  const scale = 10 ** precision;
  return Math.round(value * scale) / scale;
}

export function createHumanEquivalents(
  metrics: FootprintResponse["metrics"]
): FootprintResponse["humanEquivalents"] {
  const showerHours = metrics.waterLiters / SHOWER_LITERS_PER_MINUTE / 60;

  return {
    drivingMiles: rounded(metrics.co2Kg / KG_CO2_PER_MILE),
    drinkingWaterDays: Math.round(metrics.waterLiters / DAILY_DRINKING_WATER_LITERS),
    smartphoneCharges: Math.round(metrics.co2Kg / KG_CO2_PER_PHONE_CHARGE),
    headlineMetaphor:
      showerHours >= 1
        ? `Like running a shower for ${rounded(showerHours)} hours`
        : `Like running a shower for ${Math.max(1, Math.round(showerHours * 60))} minutes`
  };
}

export function mitigationFor(category: ProductCategory) {
  return tips[category];
}
