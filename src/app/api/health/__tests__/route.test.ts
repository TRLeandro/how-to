import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health (HT-12)", () => {
  const originalApiKey = process.env.GEMINI_API_KEY;

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalApiKey;
    }
  });

  it("retorna 200 OK com JSON { status: 'ok', timestamp ISO 8601 }, Cache-Control: no-store e sem vazar segredos", async () => {
    const fakeSecret = "AIzaSyTestSecretKeyDoNotLeak123";
    process.env.GEMINI_API_KEY = fakeSecret;

    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toMatch(/application\/json/i);
    expect(response.headers.get("cache-control")).toMatch(/no-store/i);

    const rawText = await response.text();
    expect(rawText).not.toContain(fakeSecret);
    expect(rawText).not.toContain("GEMINI_API_KEY");

    const body = JSON.parse(rawText) as { status: string; timestamp: string };
    expect(Object.keys(body).sort()).toEqual(["status", "timestamp"]);
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("string");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
  });
});
