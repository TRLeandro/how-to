import { describe, expect, it } from "vitest";
import { InMemoryRateLimiter } from "@/core/chat/rate-limiter";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

describe("InMemoryRateLimiter (HT-12 / RN-16)", () => {
  it("decrementa remainingHourly e remainingDaily e bloqueia ao exceder o limite horário", () => {
    const currentTime = Date.UTC(2026, 11, 13, 12, 0, 0);
    const limiter = new InMemoryRateLimiter({
      hourlyLimit: 2,
      dailyLimit: 5,
      now: () => currentTime,
    });

    const first = limiter.consume("203.0.113.10");
    expect(first).toEqual({
      allowed: true,
      remainingHourly: 1,
      remainingDaily: 4,
    });

    const second = limiter.consume("203.0.113.10");
    expect(second).toEqual({
      allowed: true,
      remainingHourly: 0,
      remainingDaily: 3,
    });

    const blocked = limiter.consume("203.0.113.10");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remainingHourly).toBe(0);
    expect(blocked.remainingDaily).toBe(3);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    // Outro IP permanece isolado com cota intacta
    const otherIp = limiter.consume("203.0.113.11");
    expect(otherIp).toEqual({
      allowed: true,
      remainingHourly: 1,
      remainingDaily: 4,
    });
  });

  it("bloqueia quando o limite diário estoura mesmo após renovar a janela horária (+61 min) e renova após +24h", () => {
    let currentTime = Date.UTC(2026, 11, 13, 10, 0, 0);
    const limiter = new InMemoryRateLimiter({
      hourlyLimit: 3,
      dailyLimit: 4,
      now: () => currentTime,
    });

    expect(limiter.consume("198.51.100.7")).toEqual({
      allowed: true,
      remainingHourly: 2,
      remainingDaily: 3,
    });
    expect(limiter.consume("198.51.100.7")).toEqual({
      allowed: true,
      remainingHourly: 1,
      remainingDaily: 2,
    });
    expect(limiter.consume("198.51.100.7")).toEqual({
      allowed: true,
      remainingHourly: 0,
      remainingDaily: 1,
    });

    // Avança 61 minutos: janela horária renovada, mas resta apenas 1 na cota diária
    currentTime += 61 * MINUTE_MS;

    const fourth = limiter.consume("198.51.100.7");
    expect(fourth).toEqual({
      allowed: true,
      remainingHourly: 2,
      remainingDaily: 0,
    });

    const blockedByDaily = limiter.consume("198.51.100.7");
    expect(blockedByDaily.allowed).toBe(false);
    expect(blockedByDaily.remainingDaily).toBe(0);
    expect(blockedByDaily.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    // Avança até completar > 24h do primeiro consumo: cota diária e horária renovam
    currentTime = Date.UTC(2026, 11, 13, 10, 0, 0) + DAY_MS + 1000;

    const afterDayReset = limiter.consume("198.51.100.7");
    expect(afterDayReset).toEqual({
      allowed: true,
      remainingHourly: 2,
      remainingDaily: 3,
    });
  });
});
