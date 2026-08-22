import { z } from "zod";

export const ProductCategorySchema = z.enum([
  "apparel",
  "electronics",
  "food_beverage",
  "home_goods",
  "packaging",
  "other"
]);

export const FootprintResponseSchema = z.object({
  productName: z.string().min(1).max(120),
  category: ProductCategorySchema,
  confidenceScore: z.number().min(0).max(1),
  metrics: z.object({
    co2Kg: z.number().nonnegative().max(1_000_000),
    waterLiters: z.number().nonnegative().max(1_000_000_000),
    landSqMeters: z.number().nonnegative().max(1_000_000).optional()
  }),
  humanEquivalents: z.object({
    drivingMiles: z.number().nonnegative(),
    drinkingWaterDays: z.number().nonnegative(),
    smartphoneCharges: z.number().nonnegative(),
    headlineMetaphor: z.string().min(1).max(180)
  }),
  mitigationTip: z.string().min(1).max(240)
});

export type FootprintResponse = z.infer<typeof FootprintResponseSchema>;
export type ProductCategory = z.infer<typeof ProductCategorySchema>;

export const ClarificationPayloadSchema = z.object({
  question: z.string().min(1).max(180),
  options: z.array(z.string().min(1).max(80)).min(2).max(4)
});

export type ClarificationPayload = z.infer<typeof ClarificationPayloadSchema>;

export const ModelFootprintSchema = z.object({
  status: z.enum(["estimate", "clarification"]),
  estimate: z
    .object({
      productName: z.string(),
      category: ProductCategorySchema,
      confidenceScore: z.number().min(0).max(1),
      metrics: z.object({
        co2Kg: z.number().nonnegative(),
        waterLiters: z.number().nonnegative(),
        landSqMeters: z.number().nonnegative().nullable()
      }),
      humanEquivalents: z.object({
        drivingMiles: z.number().nonnegative(),
        drinkingWaterDays: z.number().nonnegative(),
        smartphoneCharges: z.number().nonnegative(),
        headlineMetaphor: z.string()
      }),
      mitigationTip: z.string()
    })
    .nullable(),
  clarification: ClarificationPayloadSchema.nullable(),
  evidence: z.object({
    barcode: z.string().nullable(),
    brandText: z.string().nullable(),
    benchmarkQuery: z.string().nullable(),
    estimatedMassKg: z.number().positive().nullable()
  })
});

export type ModelFootprint = z.infer<typeof ModelFootprintSchema>;

export const TextEstimateRequestSchema = z.object({
  query: z.string().trim().min(2).max(180),
  clarification: z.string().trim().max(120).optional()
});

export const JsonEstimateRequestSchema = z
  .object({
    query: z.string().trim().min(2).max(180).optional(),
    image: z
      .string()
      .max(6_500_000)
      .regex(/^data:image\/(jpeg|png|heic|heif);base64,/i)
      .optional(),
    clarification: z.string().trim().max(120).optional()
  })
  .refine((value) => Boolean(value.query || value.image), {
    message: "Provide a text query or image."
  });

export const EstimateSourceSchema = z.object({
  provider: z.enum(["OpenAI", "Climatiq", "Open Food Facts", "Static median"]),
  label: z.string(),
  detail: z.string().optional(),
  url: z.string().url().optional()
});

export type EstimateSource = z.infer<typeof EstimateSourceSchema>;

export const EstimateSuccessSchema = z.object({
  status: z.literal("estimate"),
  estimate: FootprintResponseSchema,
  meta: z.object({
    mode: z.enum(["model", "benchmark", "static"]),
    sources: z.array(EstimateSourceSchema),
    warnings: z.array(z.string()),
    requestId: z.string()
  })
});

export const ClarificationResponseSchema = z.object({
  status: z.literal("clarification"),
  clarification: ClarificationPayloadSchema,
  requestId: z.string()
});

export const ApiErrorSchema = z.object({
  status: z.literal("error"),
  error: z.object({
    code: z.enum([
      "INVALID_REQUEST",
      "UNSUPPORTED_IMAGE",
      "PAYLOAD_TOO_LARGE",
      "RATE_LIMITED",
      "PROVIDER_UNAVAILABLE",
      "MISCONFIGURED",
      "INTERNAL_ERROR"
    ]),
    message: z.string(),
    retryable: z.boolean()
  }),
  requestId: z.string()
});

export const EstimateApiResponseSchema = z.discriminatedUnion("status", [
  EstimateSuccessSchema,
  ClarificationResponseSchema,
  ApiErrorSchema
]);

export type EstimateApiResponse = z.infer<typeof EstimateApiResponseSchema>;

export interface EstimateInput {
  query?: string;
  imageDataUrl?: string;
  clarification?: string;
}
