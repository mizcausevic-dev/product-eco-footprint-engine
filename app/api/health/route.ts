import { NextResponse } from "next/server";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export function GET() {
  const checks = {
    openai: Boolean(process.env.OPENAI_API_KEY),
    rateLimit: Boolean(
      process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ),
    climatiq: Boolean(process.env.CLIMATIQ_API_KEY)
  };
  const ready = checks.openai && checks.rateLimit;
  return NextResponse.json(
    {
      status: ready ? "ready" : "degraded",
      checks,
      timestamp: new Date().toISOString()
    },
    { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
