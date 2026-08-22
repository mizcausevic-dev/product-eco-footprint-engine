import { describe, expect, it } from "vitest";
import { createHumanEquivalents } from "@/lib/equivalents";

describe("human equivalents", () => {
  it("derives all equivalents from the metrics", () => {
    const result = createHumanEquivalents({ co2Kg: 8, waterLiters: 2_700, landSqMeters: 2.4 });
    expect(result.drivingMiles).toBeGreaterThan(20);
    expect(result.drinkingWaterDays).toBe(1_350);
    expect(result.smartphoneCharges).toBe(1_000);
    expect(result.headlineMetaphor).toContain("shower");
  });
});
