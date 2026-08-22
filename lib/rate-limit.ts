import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const WINDOW_MS = 60_000;
const REQUESTS_PER_WINDOW = 12;
const localWindows = new Map<string, { count: number; resetAt: number }>();

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  configured: boolean;
}

async function hashIdentifier(identifier: string) {
  const bytes = new TextEncoder().encode(identifier);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function localLimit(key: string): RateLimitResult {
  const now = Date.now();
  const existing = localWindows.get(key);
  const bucket = !existing || existing.resetAt <= now ? { count: 0, resetAt: now + WINDOW_MS } : existing;
  bucket.count += 1;
  localWindows.set(key, bucket);
  return {
    success: bucket.count <= REQUESTS_PER_WINDOW,
    limit: REQUESTS_PER_WINDOW,
    remaining: Math.max(0, REQUESTS_PER_WINDOW - bucket.count),
    reset: bucket.resetAt,
    configured: false
  };
}

export async function applyRateLimit(identifier: string): Promise<RateLimitResult> {
  const key = await hashIdentifier(identifier);
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) return localLimit(key);

  const redis = new Redis({ url, token });
  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.fixedWindow(REQUESTS_PER_WINDOW, "60 s"),
    analytics: false,
    prefix: "footprint:estimate"
  });
  const result = await ratelimit.limit(key);
  return { ...result, configured: true };
}

export function rateLimitHeaders(result: RateLimitResult) {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.reset)
  };
}
