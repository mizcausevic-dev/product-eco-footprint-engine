import type { FootprintResponse, ProductCategory } from "@/lib/contracts";
import { createHumanEquivalents, mitigationFor } from "@/lib/equivalents";

export const EVERYDAY_ITEMS = [
  "cotton t-shirt",
  "polyester t-shirt",
  "blue jeans",
  "running shoes",
  "wool sweater",
  "winter jacket",
  "smartphone",
  "laptop computer",
  "wireless headphones",
  "television",
  "tablet",
  "smartwatch",
  "coffee maker",
  "toaster",
  "microwave oven",
  "refrigerator",
  "washing machine",
  "desk lamp",
  "wooden chair",
  "office desk",
  "mattress",
  "cotton towel",
  "ceramic mug",
  "stainless steel bottle",
  "plastic storage box",
  "paper notebook",
  "hardcover book",
  "laundry detergent",
  "shampoo bottle",
  "toothbrush",
  "toilet paper",
  "aluminum can",
  "glass bottle",
  "cardboard box",
  "plastic grocery bag",
  "ground beef",
  "chicken breast",
  "salmon fillet",
  "cheddar cheese",
  "cow's milk",
  "oat milk",
  "coffee beans",
  "chocolate bar",
  "rice",
  "pasta",
  "bread loaf",
  "banana",
  "apple",
  "potatoes",
  "bottled water"
] as const;

const categoryByItem: Record<(typeof EVERYDAY_ITEMS)[number], ProductCategory> = {
  "cotton t-shirt": "apparel",
  "polyester t-shirt": "apparel",
  "blue jeans": "apparel",
  "running shoes": "apparel",
  "wool sweater": "apparel",
  "winter jacket": "apparel",
  smartphone: "electronics",
  "laptop computer": "electronics",
  "wireless headphones": "electronics",
  television: "electronics",
  tablet: "electronics",
  smartwatch: "electronics",
  "coffee maker": "electronics",
  toaster: "electronics",
  "microwave oven": "electronics",
  refrigerator: "electronics",
  "washing machine": "electronics",
  "desk lamp": "electronics",
  "wooden chair": "home_goods",
  "office desk": "home_goods",
  mattress: "home_goods",
  "cotton towel": "home_goods",
  "ceramic mug": "home_goods",
  "stainless steel bottle": "home_goods",
  "plastic storage box": "home_goods",
  "paper notebook": "home_goods",
  "hardcover book": "home_goods",
  "laundry detergent": "home_goods",
  "shampoo bottle": "packaging",
  toothbrush: "home_goods",
  "toilet paper": "home_goods",
  "aluminum can": "packaging",
  "glass bottle": "packaging",
  "cardboard box": "packaging",
  "plastic grocery bag": "packaging",
  "ground beef": "food_beverage",
  "chicken breast": "food_beverage",
  "salmon fillet": "food_beverage",
  "cheddar cheese": "food_beverage",
  "cow's milk": "food_beverage",
  "oat milk": "food_beverage",
  "coffee beans": "food_beverage",
  "chocolate bar": "food_beverage",
  rice: "food_beverage",
  pasta: "food_beverage",
  "bread loaf": "food_beverage",
  banana: "food_beverage",
  apple: "food_beverage",
  potatoes: "food_beverage",
  "bottled water": "food_beverage"
};

const categoryMedians: Record<
  ProductCategory,
  { co2Kg: number; waterLiters: number; landSqMeters?: number }
> = {
  apparel: { co2Kg: 9, waterLiters: 2_500, landSqMeters: 2.2 },
  electronics: { co2Kg: 80, waterLiters: 12_000, landSqMeters: 6 },
  food_beverage: { co2Kg: 4, waterLiters: 1_800, landSqMeters: 3 },
  home_goods: { co2Kg: 25, waterLiters: 5_000, landSqMeters: 5 },
  packaging: { co2Kg: 1, waterLiters: 100, landSqMeters: 0.2 },
  other: { co2Kg: 10, waterLiters: 1_200, landSqMeters: 2 }
};

export function stableHash(input: string) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function findCategory(input: string): ProductCategory {
  const normalized = input.toLowerCase().trim();
  const exact = EVERYDAY_ITEMS.find(
    (item) => normalized.includes(item) || item.includes(normalized)
  );
  if (exact) return categoryByItem[exact];
  if (/shirt|jeans|shoe|sweater|jacket|dress|clothing|fabric|cotton|polyester/.test(normalized)) {
    return "apparel";
  }
  if (/phone|laptop|computer|headphone|television|tablet|watch|appliance|electronic/.test(normalized)) {
    return "electronics";
  }
  if (/food|beef|chicken|fish|milk|coffee|rice|pasta|bread|fruit|apple|banana|water/.test(normalized)) {
    return "food_beverage";
  }
  if (/bottle|box|bag|can|package|packaging/.test(normalized)) return "packaging";
  if (/chair|desk|mattress|towel|mug|furniture|home|detergent/.test(normalized)) return "home_goods";
  return "other";
}

export function getStaticMedian(input: string): FootprintResponse {
  const normalized = input.trim().toLowerCase() || "consumer product";
  const category = findCategory(normalized);
  const median = categoryMedians[category];
  const factor = 0.92 + (stableHash(`${category}:${normalized}`) % 17) / 100;
  const metrics = {
    co2Kg: Math.round(median.co2Kg * factor * 10) / 10,
    waterLiters: Math.round(median.waterLiters * factor),
    ...(median.landSqMeters
      ? { landSqMeters: Math.round(median.landSqMeters * factor * 10) / 10 }
      : {})
  };

  return {
    productName: normalized.replace(/\b\w/g, (letter) => letter.toUpperCase()),
    category,
    confidenceScore: 0.42,
    metrics,
    humanEquivalents: createHumanEquivalents(metrics),
    mitigationTip: mitigationFor(category)
  };
}

export function getSuggestions(query: string, limit = 5) {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2) return [];
  return EVERYDAY_ITEMS.filter((item) => item.includes(normalized)).slice(0, limit);
}
