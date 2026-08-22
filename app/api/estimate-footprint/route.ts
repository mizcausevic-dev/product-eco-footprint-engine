import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { estimateFootprint } from "@/lib/estimator";
import {
  JsonEstimateRequestSchema,
  TextEstimateRequestSchema,
  type EstimateApiResponse,
  type EstimateInput
} from "@/lib/contracts";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 4.5 * 1024 * 1024;
const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/heic", "image/heif"]);

type ErrorCode = Extract<EstimateApiResponse, { status: "error" }>["error"]["code"];

function requestId() {
  return crypto.randomUUID();
}

function errorResponse(
  id: string,
  code: ErrorCode,
  message: string,
  status: number,
  retryable = false,
  headers: Record<string, string> = {}
) {
  return NextResponse.json<EstimateApiResponse>(
    { status: "error", error: { code, message, retryable }, requestId: id },
    { status, headers: { "Cache-Control": "no-store", ...headers } }
  );
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

function hasValidSignature(bytes: Uint8Array, mime: string) {
  if (mime === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === "image/png") {
    return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  }
  if (mime === "image/heic" || mime === "image/heif") {
    const brand = new TextDecoder().decode(bytes.slice(4, 12));
    return brand.startsWith("ftyp") && /(heic|heix|hevc|hevx|mif1|msf1)/.test(brand.slice(4));
  }
  return false;
}

async function parseMultipart(request: Request): Promise<EstimateInput> {
  const formData = await request.formData();
  const file = formData.get("image");
  const rawQuery = formData.get("query");
  const rawClarification = formData.get("clarification");
  const query = typeof rawQuery === "string" && rawQuery.trim() ? rawQuery : undefined;
  const clarification =
    typeof rawClarification === "string" && rawClarification.trim()
      ? rawClarification
      : undefined;

  if (file === null || typeof file === "string") {
    if (!query) throw new RequestValidationError("INVALID_REQUEST", "Provide an image or text query.");
    return TextEstimateRequestSchema.parse({ query, clarification });
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new RequestValidationError("PAYLOAD_TOO_LARGE", "Image must be 4.5 MB or smaller.");
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new RequestValidationError("UNSUPPORTED_IMAGE", "Use a HEIC, JPEG, or PNG image.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasValidSignature(bytes, file.type)) {
    throw new RequestValidationError("UNSUPPORTED_IMAGE", "The file content does not match its image type.");
  }
  return {
    query,
    clarification,
    imageDataUrl: `data:${file.type};base64,${bytesToBase64(bytes)}`
  };
}

async function parseRequest(request: Request): Promise<EstimateInput> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType.includes("multipart/form-data")) return parseMultipart(request);
  if (contentType.includes("application/json")) {
    const parsed = JsonEstimateRequestSchema.parse(await request.json());
    return { query: parsed.query, imageDataUrl: parsed.image, clarification: parsed.clarification };
  }
  throw new RequestValidationError(
    "INVALID_REQUEST",
    "Content-Type must be multipart/form-data or application/json."
  );
}

class RequestValidationError extends Error {
  constructor(
    public readonly code: "INVALID_REQUEST" | "UNSUPPORTED_IMAGE" | "PAYLOAD_TOO_LARGE",
    message: string
  ) {
    super(message);
  }
}

export async function POST(request: Request) {
  const id = requestId();
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_REQUEST_BYTES) {
    return errorResponse(id, "PAYLOAD_TOO_LARGE", "Request is too large.", 413);
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const identifier = forwarded || request.headers.get("x-real-ip") || "anonymous";

  try {
    const limit = await applyRateLimit(identifier);
    const limitHeaders = rateLimitHeaders(limit);
    if (process.env.NODE_ENV === "production" && !limit.configured) {
      return errorResponse(
        id,
        "MISCONFIGURED",
        "The production rate limiter is not configured.",
        503,
        true,
        limitHeaders
      );
    }
    if (!limit.success) {
      return errorResponse(
        id,
        "RATE_LIMITED",
        "Too many estimates. Try again in about a minute.",
        429,
        true,
        { ...limitHeaders, "Retry-After": "60" }
      );
    }

    const input = await parseRequest(request);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 22_000);
    const abort = () => controller.abort();
    request.signal.addEventListener("abort", abort, { once: true });

    try {
      const result = await estimateFootprint(input, controller.signal);
      if (result.status === "clarification" && result.clarification) {
        return NextResponse.json<EstimateApiResponse>(
          { status: "clarification", clarification: result.clarification, requestId: id },
          { headers: { "Cache-Control": "no-store", ...limitHeaders } }
        );
      }
      if (!result.estimate || !result.meta) throw new Error("Estimator returned no result.");
      return NextResponse.json<EstimateApiResponse>(
        { status: "estimate", estimate: result.estimate, meta: { ...result.meta, requestId: id } },
        { headers: { "Cache-Control": "no-store", ...limitHeaders } }
      );
    } finally {
      clearTimeout(timeout);
      request.signal.removeEventListener("abort", abort);
    }
  } catch (error) {
    if (error instanceof RequestValidationError) {
      const status = error.code === "PAYLOAD_TOO_LARGE" ? 413 : 400;
      return errorResponse(id, error.code, error.message, status);
    }
    if (error instanceof ZodError || error instanceof SyntaxError) {
      return errorResponse(id, "INVALID_REQUEST", "The submitted data is invalid.", 400);
    }
    if (error instanceof Error && error.name === "AbortError") {
      return errorResponse(id, "PROVIDER_UNAVAILABLE", "The estimate timed out. Try again.", 504, true);
    }
    return errorResponse(id, "INTERNAL_ERROR", "The estimate could not be completed.", 500, true);
  }
}
