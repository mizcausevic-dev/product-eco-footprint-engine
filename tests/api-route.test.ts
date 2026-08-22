import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/estimate-footprint/route";
import { EstimateApiResponseSchema } from "@/lib/contracts";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/estimate-footprint", () => {
  it("returns a validated static estimate when live model credentials are absent", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    const response = await POST(
      new Request("http://localhost/api/estimate-footprint", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "127.0.0.10" },
        body: JSON.stringify({ query: "cotton t-shirt" })
      })
    );
    const body = EstimateApiResponseSchema.parse(await response.json());
    expect(response.status).toBe(200);
    expect(body.status).toBe("estimate");
    if (body.status === "estimate") expect(body.meta.mode).toBe("static");
  });

  it("rejects unsupported content types", async () => {
    const response = await POST(
      new Request("http://localhost/api/estimate-footprint", {
        method: "POST",
        headers: { "Content-Type": "text/plain", "x-forwarded-for": "127.0.0.11" },
        body: "cotton t-shirt"
      })
    );
    expect(response.status).toBe(400);
    const body = EstimateApiResponseSchema.parse(await response.json());
    expect(body.status).toBe("error");
  });

  it("rejects a request declared larger than the hard ceiling", async () => {
    const response = await POST(
      new Request("http://localhost/api/estimate-footprint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": String(7 * 1024 * 1024),
          "x-forwarded-for": "127.0.0.12"
        },
        body: JSON.stringify({ query: "phone" })
      })
    );
    expect(response.status).toBe(413);
  });
});
