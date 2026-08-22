import { z } from "zod";
import type { EstimateSource } from "@/lib/contracts";

const OpenFoodFactsSchema = z.object({
  status: z.number().optional(),
  product: z
    .object({
      product_name: z.string().optional(),
      brands: z.string().optional(),
      categories: z.string().optional()
    })
    .passthrough()
    .optional()
});

const ClimatiqSearchSchema = z.object({
  results: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      source: z.string(),
      source_dataset: z.string().optional(),
      source_link: z.string().url().optional(),
      unit: z.string(),
      unit_type: z.string(),
      factor: z.number().nullable(),
      data_quality_flags: z.array(z.string()).optional()
    })
  )
});

export interface BenchmarkEvidence {
  productName?: string;
  brand?: string;
  co2Kg?: number;
  source?: EstimateSource;
  warnings: string[];
}

function withTimeout(parent: AbortSignal | undefined, milliseconds: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), milliseconds);
  const onAbort = () => controller.abort();
  parent?.addEventListener("abort", onAbort, { once: true });
  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timeout);
      parent?.removeEventListener("abort", onAbort);
    }
  };
}

export async function lookupOpenFoodFacts(
  barcode: string,
  signal?: AbortSignal
): Promise<BenchmarkEvidence | null> {
  if (!/^\d{8,14}$/.test(barcode)) return null;
  const timeout = withTimeout(signal, 4_500);
  try {
    const fields = "product_name,brands,categories";
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${fields}`,
      {
        signal: timeout.signal,
        headers: {
          "User-Agent": process.env.OPEN_FOOD_FACTS_USER_AGENT ?? "Footprint/1.0 (https://example.com)"
        }
      }
    );
    if (!response.ok) return null;
    const parsed = OpenFoodFactsSchema.safeParse(await response.json());
    if (!parsed.success || !parsed.data.product) return null;
    return {
      productName: parsed.data.product.product_name,
      brand: parsed.data.product.brands,
      warnings: [],
      source: {
        provider: "Open Food Facts",
        label: "Barcode product record",
        detail: `Barcode ${barcode}; identity fields only`,
        url: `https://world.openfoodfacts.org/product/${barcode}`
      }
    };
  } catch {
    return { warnings: ["Open Food Facts lookup timed out or was unavailable."] };
  } finally {
    timeout.cleanup();
  }
}

export async function lookupClimatiq(
  query: string,
  estimatedMassKg: number | null,
  signal?: AbortSignal
): Promise<BenchmarkEvidence | null> {
  const apiKey = process.env.CLIMATIQ_API_KEY;
  if (!apiKey || !query || !estimatedMassKg) return null;
  const params = new URLSearchParams({
    query: query.slice(0, 120),
    data_version: process.env.CLIMATIQ_DATA_VERSION ?? "^34",
    unit_type: "Weight",
    access_type: "public",
    results_per_page: "5"
  });
  const timeout = withTimeout(signal, 4_500);
  try {
    const response = await fetch(`https://api.climatiq.io/data/v1/search?${params}`, {
      signal: timeout.signal,
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    if (!response.ok) return null;
    const parsed = ClimatiqSearchSchema.safeParse(await response.json());
    if (!parsed.success) return null;
    const factor = parsed.data.results.find(
      (item) => item.factor !== null && /kg/i.test(item.unit) && item.unit_type === "Weight"
    );
    if (!factor?.factor) {
      return { warnings: ["Climatiq found no compatible public weight-based factor."] };
    }
    return {
      co2Kg: Math.round(factor.factor * estimatedMassKg * 100) / 100,
      warnings: factor.data_quality_flags?.length
        ? [`Climatiq factor flags: ${factor.data_quality_flags.join(", ")}.`]
        : [],
      source: {
        provider: "Climatiq",
        label: factor.name,
        detail: `${factor.source}${factor.source_dataset ? `, ${factor.source_dataset}` : ""}; normalized by estimated mass`,
        url: factor.source_link
      }
    };
  } catch {
    return { warnings: ["Climatiq lookup timed out or was unavailable."] };
  } finally {
    timeout.cleanup();
  }
}
