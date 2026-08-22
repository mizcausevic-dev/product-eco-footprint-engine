import { describe, expect, it } from "vitest";
import { EstimateApiResponseSchema, FootprintResponseSchema } from "@/lib/contracts";
import { getStaticMedian } from "@/lib/medians";

describe("footprint data contracts", () => {
  it("accepts the canonical static estimate", () => {
    expect(FootprintResponseSchema.parse(getStaticMedian("cotton t-shirt"))).toBeTruthy();
  });

  it("rejects negative environmental metrics", () => {
    const estimate = getStaticMedian("smartphone");
    expect(() =>
      FootprintResponseSchema.parse({
        ...estimate,
        metrics: { ...estimate.metrics, co2Kg: -1 }
      })
    ).toThrow();
  });

  it("validates the estimate API envelope", () => {
    const estimate = getStaticMedian("blue jeans");
    const response = EstimateApiResponseSchema.parse({
      status: "estimate",
      estimate,
      meta: {
        mode: "static",
        sources: [{ provider: "Static median", label: "Test proxy" }],
        warnings: [],
        requestId: crypto.randomUUID()
      }
    });
    expect(response.status).toBe("estimate");
  });
});
