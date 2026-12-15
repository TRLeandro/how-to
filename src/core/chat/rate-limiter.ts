import "server-only";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const PRUNE_COOLDOWN_MS = 60 * 1000;
const DEFAULT_HOURLY_LIMIT = 20;
const DEFAULT_DAILY_LIMIT = 50;
const MAX_TRACKED_KEYS = 5000;

export interface RateLimitConsumeResult {
  allowed: boolean;
  remainingHourly: number;
  remainingDaily: number;
  retryAfterSeconds?: number;
}

export interface RateLimiter {
  consume(key: string): RateLimitConsumeResult;
}

export interface InMemoryRateLimiterOptions {
  hourlyLimit?: number;
  dailyLimit?: number;
  maxTrackedKeys?: number;
  now?: () => number;
}

interface WindowBucket {
  hourlyWindowStart: number;
  hourlyCount: number;
  dailyWindowStart: number;
  dailyCount: number;
}

export function parsePositiveIntEnv(
  rawValue: string | undefined,
  fallback: number,
): number {
  if (!rawValue) {
    return fallback;
  }
  const trimmed = rawValue.trim();
  if (!/^\d+$/.test(trimmed)) {
    return fallback;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : fallback;
}

/**
 * Limitador em memória por chave (hash de IP) com janelas fixa de 1h e 24h (RN-16).
 */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly hourlyLimit: number;
  private readonly dailyLimit: number;
  private readonly maxTrackedKeys: number;
  private readonly now: () => number;
  private readonly buckets = new Map<string, WindowBucket>();
  private lastPruneAt = 0;

  constructor(options: InMemoryRateLimiterOptions = {}) {
    const hourly =
      options.hourlyLimit !== undefined ? Math.floor(options.hourlyLimit) : 0;
    const daily =
      options.dailyLimit !== undefined ? Math.floor(options.dailyLimit) : 0;
    const maxKeys =
      options.maxTrackedKeys !== undefined
        ? Math.floor(options.maxTrackedKeys)
        : 0;

    this.hourlyLimit = hourly >= 1 ? hourly : DEFAULT_HOURLY_LIMIT;
    this.dailyLimit = daily >= 1 ? daily : DEFAULT_DAILY_LIMIT;
    this.maxTrackedKeys = maxKeys >= 1 ? maxKeys : MAX_TRACKED_KEYS;
    this.now = options.now ?? (() => Date.now());
  }

  private ensureCapacity(currentTime: number): void {
    if (this.buckets.size < this.maxTrackedKeys) {
      return;
    }

    if (currentTime - this.lastPruneAt >= PRUNE_COOLDOWN_MS) {
      this.lastPruneAt = currentTime;
      for (const [key, bucket] of this.buckets.entries()) {
        if (currentTime - bucket.dailyWindowStart >= DAY_MS) {
          this.buckets.delete(key);
        }
      }
    }

    // Eviction FIFO/LRU determinística caso atinja o teto dentro da janela de 24h
    while (this.buckets.size >= this.maxTrackedKeys) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey === undefined) {
        break;
      }
      this.buckets.delete(oldestKey);
    }
  }

  consume(key: string): RateLimitConsumeResult {
    const currentTime = this.now();

    let bucket = this.buckets.get(key);
    if (bucket) {
      this.buckets.delete(key);
      this.buckets.set(key, bucket);
    } else {
      this.ensureCapacity(currentTime);
      bucket = {
        hourlyWindowStart: currentTime,
        hourlyCount: 0,
        dailyWindowStart: currentTime,
        dailyCount: 0,
      };
      this.buckets.set(key, bucket);
    }

    if (currentTime - bucket.hourlyWindowStart >= HOUR_MS) {
      bucket.hourlyWindowStart = currentTime;
      bucket.hourlyCount = 0;
    }

    if (currentTime - bucket.dailyWindowStart >= DAY_MS) {
      bucket.dailyWindowStart = currentTime;
      bucket.dailyCount = 0;
    }

    const hourlyExceeded = bucket.hourlyCount >= this.hourlyLimit;
    const dailyExceeded = bucket.dailyCount >= this.dailyLimit;

    if (hourlyExceeded || dailyExceeded) {
      const hourlyResetMs = hourlyExceeded
        ? bucket.hourlyWindowStart + HOUR_MS - currentTime
        : 0;
      const dailyResetMs = dailyExceeded
        ? bucket.dailyWindowStart + DAY_MS - currentTime
        : 0;
      const waitMs = Math.max(hourlyResetMs, dailyResetMs);

      return {
        allowed: false,
        remainingHourly: Math.max(0, this.hourlyLimit - bucket.hourlyCount),
        remainingDaily: Math.max(0, this.dailyLimit - bucket.dailyCount),
        retryAfterSeconds: Math.max(1, Math.ceil(waitMs / 1000)),
      };
    }

    bucket.hourlyCount += 1;
    bucket.dailyCount += 1;

    return {
      allowed: true,
      remainingHourly: Math.max(0, this.hourlyLimit - bucket.hourlyCount),
      remainingDaily: Math.max(0, this.dailyLimit - bucket.dailyCount),
    };
  }
}

let defaultRateLimiter: InMemoryRateLimiter | null = null;

export function getDefaultRateLimiter(): RateLimiter {
  if (!defaultRateLimiter) {
    defaultRateLimiter = new InMemoryRateLimiter({
      hourlyLimit: parsePositiveIntEnv(
        process.env.CHAT_RATE_LIMIT_HOURLY,
        DEFAULT_HOURLY_LIMIT,
      ),
      dailyLimit: parsePositiveIntEnv(
        process.env.CHAT_RATE_LIMIT_DAILY,
        DEFAULT_DAILY_LIMIT,
      ),
    });
  }
  return defaultRateLimiter;
}
