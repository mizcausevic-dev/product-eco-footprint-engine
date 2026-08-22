import { describe, expect, it } from "vitest";
import { EVERYDAY_ITEMS, findCategory, getStaticMedian, getSuggestions, stableHash } from "@/lib/medians";

describe("deterministic fallback medians", () => {
  it("ships exactly 50 everyday autocomplete items", () => {
    expect(EVERYDAY_ITEMS).toHaveLength(50);
    expect(new Set(EVERYDAY_ITEMS).size).toBe(50);
  });

  it("returns the same estimate for the same normalized query", () => {
    expect(getStaticMedian("cotton t-shirt")).toEqual(getStaticMedian("cotton t-shirt"));
    expect(stableHash("apparel:cotton t-shirt")).toBe(stableHash("apparel:cotton t-shirt"));
  });

  it("classifies common products and produces bounded suggestions", () => {
    expect(findCategory("new smartphone")).toBe("electronics");
    expect(findCategory("1 kg ground beef")).toBe("food_beverage");
    expect(getSuggestions("shirt").length).toBeLessThanOrEqual(5);
  });
});
